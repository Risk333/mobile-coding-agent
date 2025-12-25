from aider.io import InputOutput
import logging
import queue

logger = logging.getLogger("AgentIO")

class InteractiveMobileIO(InputOutput):
    def __init__(self, input_queue, broadcast_func, chat_history_file=None, input_history_file=None):
        super().__init__(
            yes=False,
            chat_history_file=chat_history_file,
            input_history_file=input_history_file
        )
        self.input_queue = input_queue
        self.broadcast_func = broadcast_func

    def tool_output(self, *args, **kwargs):
        # We override tool_output to stream logs to mobile
        # args might be (msg, log_level) or just (msg,)
        if args:
            msg = args[0]
        else:
            msg = ""
            
        self.broadcast_func({
            "type": "LOG",
            "payload": str(msg)
        })
        # Still log to local console for debugging
        logger.info(f"[AIDER] {msg}")

    def get_input(self, prompt, default=None, line_editor=True):
        # Notify mobile we need input
        self.broadcast_func({
            "type": "INPUT_REQ",
            "payload": {"prompt": prompt}
        })

        logger.info(f"Waiting for input for prompt: {prompt}")
        
        # Block until we get a reply
        # We expect a payload like { "type": "REPLY", "content": "..." }
        try:
            # We loop because we might receive other commands/logs that aren't the reply
            # But in the strict protocol, we just wait for the next item.
            while True:
                msg = self.input_queue.get()
                msg_type = msg.get("type")
                
                if msg_type == "REPLY":
                    content = msg.get("content") or msg.get("payload") # Handle both formats if inconsistent
                    # strict adherence to plan says "REPLY" -> Return received string.
                    # Previous phase plan said { "type": "REPLY", "content": "..." }
                    # Just in case payload wrapper is used:
                    if isinstance(content, dict) and "content" in content:
                        return content["content"]
                    return content
                else:
                    logger.warning(f"Received unexpected message while waiting for input: {msg}")
                    # In a robust system we might re-queue this if it's a new COMMAND
                    # For now, we drop or log.
        except Exception as e:
            logger.error(f"Error in get_input: {e}")
            return ""

    def confirm_ask(self, question, default="y", **kwargs):
        # Confirm actions (like file creation/deletion if not auto)
        # kwargs might contain 'subject' or other metadata from aider
        self.broadcast_func({
            "type": "CONFIRM_REQ",
            "payload": {"question": question}
        })
        
        logger.info(f"Waiting for confirmation: {question}")
        
        try:
            while True:
                msg = self.input_queue.get()
                msg_type = msg.get("type")
                
                if msg_type == "REPLY":
                    content = msg.get("content") or msg.get("payload")
                    if isinstance(content, str):
                        return content.lower().strip() in ("yes", "y")
                    return False
        except Exception as e:
            logger.error(f"Error in confirm_ask: {e}")
            return False
