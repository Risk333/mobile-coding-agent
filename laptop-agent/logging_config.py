import logging
import os

def configure_logging():
    """
    Configures logging to write to debug.log and keep terminal clean but informative.
    """
    # 1. Root logger -> debug.log (Capture EVERYTHING)
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        filename='debug.log',
        filemode='w'
    )

    # 2. Console Handler -> Standard Output
    # We want "clear terminal" but WITH operational status.
    console = logging.StreamHandler()
    console.setLevel(logging.INFO) # Show INFO and up
    
    # Custom Filter to only show relevant agent logs in terminal
    class AgentFilter(logging.Filter):
        def filter(self, record):
            # Show logs from our modules, hide external noise (like Aider internals, urllib, etc)
            allowed_loggers = ['LaptopAgent', 'AgentRunner', 'AgentIO']
            return record.name in allowed_loggers
            
    console.addFilter(AgentFilter())
    
    # Simple formatter for terminal
    formatter = logging.Formatter('%(message)s') # Just the message for cleaner look
    console.setFormatter(formatter)
    
    logging.getLogger('').addHandler(console)
