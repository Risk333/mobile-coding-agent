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

def list_files(base_path, target_dir):
    """
    Returns directory listing in Mobile Agent format.
    Response: { "path": target_dir, "items": [ { "name": "...", "path": "...", "type": "file"|"dir" } ] }
    """
    if not is_safe_path(base_path, target_dir):
        return {"error": "Access Denied: Path traversal detected."}

    full_path = os.path.join(base_path, target_dir)
    
    if not os.path.isdir(full_path):
        return {"error": f"Not a directory: {target_dir}"}

    items = []
    try:
        with os.scandir(full_path) as it:
            for entry in it:
                if entry.name.startswith("."): # Optional: Hide hidden files
                    continue
                
                item_type = "dir" if entry.is_dir() else "file"
                # Construct relative path for the item (to be used as ID for next fetch)
                # If target_dir is ".", item_path is just "name"
                # e.g. "src" + "components" -> "src/components"
                item_rel_path = os.path.join(target_dir, entry.name).replace("\\", "/")
                if item_rel_path.startswith("./"):
                    item_rel_path = item_rel_path[2:]

                items.append({
                    "name": entry.name,
                    "path": item_rel_path,
                    "type": item_type
                })
        
        # Sort: Dirs first, then alphabetical
        items.sort(key=lambda x: (x["type"] != "dir", x["name"].lower()))
        
        return {
            "path": target_dir,
            "items": items
        }

    except Exception as e:
        logger.error(f"Error listing directory: {e}")
        return {"error": str(e)}

def read_file(base_path, target_file):
    """
    Returns file content in Mobile Agent format.
    Response: { "path": target_file, "content": "..." }
    """
    if not is_safe_path(base_path, target_file):
        return {"error": "Access Denied"}

    full_path = os.path.join(base_path, target_file)

    if not os.path.isfile(full_path):
        return {"error": f"Not a file: {target_file}"}

    try:
        with open(full_path, "r", encoding="utf-8") as f:
            content = f.read()
        return {
            "path": target_file,
            "content": content
        }
    except UnicodeDecodeError:
        return {"error": "Binary file detected"}
    except Exception as e:
        logger.error(f"Error reading file: {e}")
        return {"error": str(e)}
