import os
import subprocess
import logging
from dotenv import load_dotenv

# Load env vars
load_dotenv()

from aider.coders import Coder
from aider.models import Model
from agent_io import InteractiveMobileIO

logger = logging.getLogger("AgentRunner")

def run_agent_loop(repo_path, input_queue, broadcast_func):
    """
    Main blocking loop for the agent worker.
    """
    logger.info(f"Starting Agent Loop for Repo: {repo_path}")
    
    # 1. Initialize IO
    # Define history files in the repo root
    chat_history = os.path.join(repo_path, ".aider.chat.history.md")
    input_history = os.path.join(repo_path, ".aider.input.history")
    
    io = InteractiveMobileIO(
        input_queue, 
        broadcast_func,
        chat_history_file=chat_history,
        input_history_file=input_history
    )

    # Change to repo directory for Aider to detect git root
    if os.path.exists(repo_path):
        os.chdir(repo_path)
    else:
        logger.warning(f"Repo path {repo_path} does not exist.")

    # 2. Loop
    while True:
        try:
            logger.info("Waiting for instruction...")
            # Blocking wait for COMMAND
            msg = input_queue.get()
            
            msg_type = msg.get("type")
            if msg_type != "COMMAND":
                logger.debug(f"Ignoring non-command message in main loop: {msg_type}")
                continue

            instruction = msg.get("content") or msg.get("payload")
            logger.info(f"Received Instruction: {instruction}")

            # 2.2 Initialize Coder
            # Switch to gpt-4o-mini as requested (cheaper model)
            # Enable chat history restoration
            coder = Coder.create(
                main_model=Model("gpt-4o-mini"), 
                io=io,
                restore_chat_history=True,
                # root arg is not supported by Coder.create/init, relies on CWD
                auto_commits=False,
                dirty_commits=True,
            )

            # 2.3 Run Instruction
            coder.run(instruction)

            # 2.4 Granular Review Logic
            logger.info("Instruction completed. Checking for changes...")
            
            # git status --porcelain
            # Returns: "XY PATH\n..."
            result = subprocess.run(
                ["git", "status", "--porcelain"],
                cwd=repo_path,
                capture_output=True,
                text=True,
                check=True
            )
            
            status_output = result.stdout.strip()
            
            if not status_output:
                broadcast_func({
                    "type": "SUCCESS",
                    "payload": "No changes made."
                })
                continue
            
            # Parse changed files
            files = []
            file_map = {} # path -> status code
            
            for line in status_output.split("\n"):
                if not line.strip(): continue
                # format: XY Path
                # XY can be "M ", "??", " M", etc.
                parts = line.split(maxsplit=1)
                if len(parts) == 2:
                    code, path = parts
                    # Remove quotes if path is quoted
                    path = path.strip('"')
                    files.append({"name": path, "status": code})
                    file_map[path] = code

            # 2.4.3 Send Review Request
            # In a real app we'd generate diffs per file.
            # For now, we send the list of files.
            broadcast_func({
                "type": "REVIEW_REQ",
                "payload": {
                    "files": files,
                    "summary": f"Modified {len(files)} files."
                }
            })

            # 2.4.4 Wait for Review Response
            logger.info("Waiting for review response...")
            review_msg = input_queue.get() # Block for REPLY/REVIEW_RES based on protocol. 
            # Protocol says: Valid response { "rejected_files": ["a.py"], "commit_msg": "..." }
            
            # We assume the message comes in fully parsed as a dict matching that structure 
            # or wrapped in a 'payload' if it's a standard msg.
            response_payload = review_msg.get("payload") or review_msg
            
            rejected_files = response_payload.get("rejected_files", [])
            commit_msg = response_payload.get("commit_msg", "Applied changes")
            
            logger.info(f"Review received. Rejected: {len(rejected_files)}, Msg: {commit_msg}")

            # 2.2.5 Apply Rejections
            for file_path in rejected_files:
                status = file_map.get(file_path)
                full_path = os.path.join(repo_path, file_path)
                
                if not status:
                    logger.warning(f"Rejected file {file_path} not found in original status.")
                    continue
                
                try:
                    # ?? means Untracked (New file)
                    if status == "??" or status == "?": 
                        if os.path.exists(full_path):
                            os.remove(full_path)
                            logger.info(f"Deleted new file: {file_path}")
                    else:
                        # Modified/Deleted/Renamed -> git restore
                        subprocess.run(
                            ["git", "restore", file_path],
                            cwd=repo_path,
                            check=True
                        )
                        # If it was staged (A ), we might need --staged too, but auto_commits=False usually means working dir changes.
                        logger.info(f"Restored file: {file_path}")
                        
                except Exception as e:
                    logger.error(f"Failed to revert {file_path}: {e}")

            # 2.2.6 Commit the rest
            try:
                # Add all current changes (minus reverted ones)
                subprocess.run(["git", "add", "."], cwd=repo_path, check=True)
                
                # Check if there is anything to commit
                status_check = subprocess.run(
                    ["git", "status", "--porcelain"],
                    cwd=repo_path,
                    capture_output=True,
                    text=True
                )
                
                if status_check.stdout.strip():
                    subprocess.run(
                        ["git", "commit", "-m", commit_msg],
                        cwd=repo_path,
                        check=True
                    )
                    broadcast_func({
                        "type": "SUCCESS",
                        "payload": "Changes applied and committed."
                    })
                else:
                    broadcast_func({
                        "type": "SUCCESS",
                        "payload": "No changes left to commit."
                    })

            except subprocess.CalledProcessError as e:
                logger.error(f"Commit failed: {e}")
                broadcast_func({
                    "type": "LOG",
                    "payload": f"Error during commit: {str(e)}"
                })

        except BaseException as e:
            import traceback
            logger.error(f"Error in Agent Loop: {e}")
            logger.error(traceback.format_exc())
            broadcast_func({
                "type": "LOG",
                "payload": f"Critical Error: {str(e)}"
            })
