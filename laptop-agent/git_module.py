import subprocess
import json
import logging
import os

logger = logging.getLogger("GitModule")

def handle_git_command(payload, repo_path):
    """
    Handles GIT_REQ commands.
    Input: { "command": "LOG", "limit": 100 }
    Output: { "commits": [...] } or { "error": ... }
    """
    command = payload.get("command")
    limit = payload.get("limit", 100)

    if command == "LOG":
        return get_git_log(repo_path, limit)
    else:
        return {"error": f"Unknown GIT command: {command}"}

def get_git_log(repo_path, limit):
    """
    Runs git log and converts to JSON structure for Mobile Agent.
    Schema: { "commits": [ { hash, msg, author, date, files: [] } ] }
    """
    try:
        # Command: git log --all --date-order --name-status --pretty=format:"COMMIT|%H|%an|%at|%s"
        # We add "COMMIT" prefix to easily identify start of new commit record
        cmd = [
            "git", "log", "--all", "--date-order", "--name-status",
            f"--pretty=format:COMMIT|%H|%an|%at|%s",
            f"-n{limit}"
        ]
        
        result = subprocess.check_output(cmd, cwd=repo_path, encoding="utf-8", errors="replace")
        
        commits = []
        current_commit = None
        
        for line in result.splitlines():
            line = line.strip()
            if not line: continue
            
            if line.startswith("COMMIT|"):
                # Save previous
                if current_commit:
                    commits.append(current_commit)
                
                parts = line.split("|")
                # parts[0] is "COMMIT"
                # parts[1] is Hash
                # parts[2] is Author
                # parts[3] is Timestamp
                # parts[4+] is Message
                
                if len(parts) >= 4:
                    hex_hash = parts[1]
                    author = parts[2]
                    try:
                        ts = int(parts[3])
                        date_str = datetime.fromtimestamp(ts).isoformat()
                    except:
                        date_str = ""
                    
                    msg = "|".join(parts[4:])
                    
                    current_commit = {
                        "hash": hex_hash,
                        "msg": msg,
                        "author": author,
                        "date": date_str,
                        "files": []
                    }
                else:
                    current_commit = None # Skip malformed
            
            else:
                # File Line: "M    src/main.py" or "A    README.md"
                # Tab or space separated
                if current_commit is not None:
                    # Split by whitespace, maxsplit 1 to keep filename distinct
                    # Actually standard git output is "STATUS\tFILENAME"
                    # But Python .split() handles mixed tabs/spaces well.
                    file_parts = line.split(maxsplit=1)
                    if len(file_parts) == 2:
                        status = file_parts[0]  # M, A, D, etc.
                        path = file_parts[1]
                        
                        # Mobile expects status code "A" | "M" | "D"
                        # Git can return R100 (Renamed), etc. Simplify for now.
                        status_code = status[0].upper()
                        
                        current_commit["files"].append({
                            "name": path,
                            "status": status_code
                        })
        
        # Append last one
        if current_commit:
            commits.append(current_commit)
            
        return {"commits": commits}

    except subprocess.CalledProcessError as e:
        logger.error(f"Git log failed: {e}")
        return {"error": f"Git log failed: {str(e)}"}
        
def get_file_diff_content(repo_path, file_path, commit_hash):
    """
    Fetches the content of a file at a specific commit and its parent.
    Returns: { "oldCode": string, "newCode": string }
    """
    def git_show(revision):
        try:
            # git show revision:path
            # Note: path relative to repo root
            cmd = ["git", "show", f"{revision}:{file_path}"]
            return subprocess.check_output(cmd, cwd=repo_path, encoding="utf-8", errors="replace")
        except subprocess.CalledProcessError:
            return "" # File might not exist in that revision (Added/Deleted)

    try:
        # New Content (At commit_hash)
        new_code = git_show(commit_hash)
        
        # Old Content (At commit_hash~1)
        # Attempt to fetch parent commit content. 
        # If it's the initial commit or the file didn't exist, this may fail or return empty.
        old_code = git_show(f"{commit_hash}~1")
        
        return {
            "oldCode": old_code,
            "newCode": new_code
        }
    except Exception as e:
        logger.error(f"Error fetching diff content: {e}")
        return {"error": str(e)}
