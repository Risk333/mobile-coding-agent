import os
import sys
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
            # Auto-Pilot Configuration:
            # - auto_commits=True: Automatically commit changes
            # - dirty_commits=True: Allow working on dirty repo
            coder = Coder.create(
                main_model=Model("gpt-4o-mini"), 
                io=io,
                restore_chat_history=True,
                auto_commits=True,
                dirty_commits=True,
            )

            # 2.3 Run Instruction
            # Start buffering output for this task
            io.start_buffering()
            
            coder.run(instruction)
            
            # End of task: Flush all buffered output to mobile
            sys.stdout.flush() # Flush sys.stdout to IO buffer
            io.flush_buffer()  # Send the buffer
            
            broadcast_func({
                "type": "SUCCESS",
                "payload": "Task completed."
            })

        except BaseException as e:
            import traceback
            logger.error(f"Error in Agent Loop: {e}")
            logger.error(traceback.format_exc())
            broadcast_func({
                "type": "LOG",
                "payload": f"Critical Error: {str(e)}"
            })
