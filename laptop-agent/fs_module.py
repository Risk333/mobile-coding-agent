import os
import json
import logging

logger = logging.getLogger("FSModule")

def is_safe_path(base_dir, target_path):
    """
    Ensures that target_path is within base_dir (prevents directory traversal).
    """
    try:
        # Resolve absolute paths
        abs_base = os.path.abspath(base_dir)
        abs_target = os.path.abspath(os.path.join(base_dir, target_path))
        
        # Check if abs_target starts with abs_base
        return os.path.commonpath([abs_base, abs_target]) == abs_base
    except Exception as e:
        logger.error(f"Error checking path safety: {e}")
        return False

def handle_command(payload, base_path):
    """
    Handles File System commands (LIST, READ).
    payload: { "command": "LIST"|"READ", "path": "relative/path" }
    base_path: root directory of the repository
    
    Returns: dict with "files" (for LIST), "content" (for READ), or "error".
    """
    command = payload.get("command")
    rel_path = payload.get("path", ".")
    
    # 1. Security Check
    if not is_safe_path(base_path, rel_path):
        return {"error": "Access Denied: Path traversal detected."}
        
    full_path = os.path.join(base_path, rel_path)
    
    try:
        if command == "LIST":
            if not os.path.isdir(full_path):
                 return {"error": f"Not a directory: {rel_path}"}
            
            items = []
            with os.scandir(full_path) as it:
                for entry in it:
                    # Filter out .git and potentially hidden files if needed
                    if entry.name.startswith("."):
                        continue
                        
                    item_type = "dir" if entry.is_dir() else "file"
                    items.append({
                        "name": entry.name,
                        "type": item_type
                    })
            
            # Sort: Dirs first, then Files, generic alphabetical
            items.sort(key=lambda x: (x["type"] != "dir", x["name"].lower()))
            return {"files": items}

        elif command == "READ":
            if not os.path.isfile(full_path):
                return {"error": f"Not a file: {rel_path}"}
                
            # Try reading as text
            try:
                with open(full_path, "r", encoding="utf-8") as f:
                    content = f.read()
                return {"content": content}
            except UnicodeDecodeError:
                return {"error": "Binary file detected (cannot view content)."}
        
        else:
            return {"error": f"Unknown FS command: {command}"}

    except Exception as e:
        logger.error(f"FS Operation Failed: {e}")
        return {"error": str(e)}
