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
    Runs git log and converts to JSON structure.
    format: %H|%P|%an|%at|%d|%s
    H=Hash, P=Parents, an=AuthName, at=Timestamp, d=Refs, s=Subject
    """
    try:
        # Construct command
        # --all ensures all branches are shown
        # --date-order keeps parents close to children topographically
        cmd = [
            "git", "log", "--all", "--date-order",
            f"--pretty=format:%H|%P|%an|%at|%d|%s",
            f"-n{limit}"
        ]
        
        # Run command in repo_path
        # Use utf-8 with replacement for safety
        result = subprocess.check_output(cmd, cwd=repo_path, encoding="utf-8", errors="replace")
        
        commits = []
        for line in result.splitlines():
            line = line.strip()
            if not line: continue
            
            parts = line.split("|")
            if len(parts) < 6:
                # Handle cases where msg might contain pipes or weird formatting
                # But git log format is usually robust if we stick to these fields.
                # If subject has pipes, we might just join the rest.
                # For now, strict check, but robust join for message
                 if len(parts) < 5: continue 
            
            # Unpack
            oid = parts[0]
            parents_str = parts[1]
            author = parts[2]
            try:
                timestamp = int(parts[3])
            except ValueError:
                timestamp = 0
            
            refs_str = parts[4]
            # Message is everything else (in case message contains pipes)
            message = "|".join(parts[5:]) 
            
            # Process Parents
            parents = parents_str.split() if parents_str else []
            
            # Process Refs: "(HEAD -> main, origin/main)" -> ["main", "HEAD"]
            refs = []
            if refs_str:
                # Remove parens
                cleaned = refs_str.strip("()")
                # Split by comma
                raw_refs = [r.strip() for r in cleaned.split(",")]
                for r in raw_refs:
                     # "HEAD -> main" logic: we want both "HEAD" and "main"? 
                     # Or just the label? Usually we want the labels.
                     # gitk shows labels.
                     # "HEAD -> main" means HEAD points to main.
                     if "->" in r:
                         pointer, target = r.split("->")
                         refs.append(pointer.strip())
                         refs.append(target.strip())
                     else:
                         refs.append(r)

            commits.append({
                "oid": oid,
                "parents": parents,
                "author": author,
                "timestamp": timestamp,
                "refs": refs,
                "message": message
            })
            
        return {"commits": commits}

    except subprocess.CalledProcessError as e:
        logger.error(f"Git log failed: {e}")
        return {"error": f"Git log failed: {str(e)}"}
    except Exception as e:
        logger.error(f"Error parsing git log: {e}")
        return {"error": f"Internal error: {str(e)}"}
