from aider.io import InputOutput
import logging
import sys

logger = logging.getLogger("AgentIO")

class LogBuffer:
    """
    Handles buffering, filtering, and broadcasting of logs.
    Separates the buffering logic from the IO implementation.
    """
    def __init__(self, broadcast_func):
        self._buffer = []
        self._broadcast_func = broadcast_func
        self._noise_filters = [
            "Repo-map can't include",
            "Has it been deleted from the file system"
        ]

    def append(self, text):
        """Appends text to the buffer if it's not noise."""
        if not text:
            return

        # Check for noise
        for filter_str in self._noise_filters:
            if filter_str in text:
                return

        self._buffer.append(text)

    def flush(self):
        """Broadcasts the entire buffer as a single message and clears it."""
        if not self._buffer:
            return

        full_log = "".join(self._buffer)
        if not full_log.strip():
            return

        self._broadcast_func({
            "type": "LOG",
            "payload": full_log
        })
        self.clear()

    def clear(self):
        """Clears the buffer without broadcasting."""
        self._buffer = []


class SysStdoutCapturer:
    """
     intercepts calls to sys.stdout and redirects them to the LogBuffer.
    Used to capture the AI's streaming response from Aider.
    """
    def __init__(self, original_stdout, log_buffer):
        self.original_stdout = original_stdout
        self.log_buffer = log_buffer

    def write(self, text):
        # 1. Write to original stdout for laptop terminal visibility
        self.original_stdout.write(text)
        
        # 2. Capture into the buffer for the mobile client
        self.log_buffer.append(text)

    def flush(self):
        self.original_stdout.flush()

    def isatty(self):
        # Return False to force Aider into 'pipe mode', preventing hard line-wrapping.
        return False

    @property
    def encoding(self):
        return self.original_stdout.encoding


class InteractiveMobileIO(InputOutput):
    """
    Custom Aider IO that interacts with a mobile client via WebSocket/Broadcast.
    Implements 'Buffered Output Mode' where logs are accumulated and sent in chunks.
    """
    def __init__(self, input_queue, broadcast_func, chat_history_file=None, input_history_file=None):
        super().__init__(
            yes=True,  # Global Auto-Approval for Auto-Pilot mode
            chat_history_file=chat_history_file,
            input_history_file=input_history_file
        )
        self.input_queue = input_queue
        self.broadcast_func = broadcast_func
        
        # dedicated component for buffering logic
        self.log_buffer = LogBuffer(broadcast_func)

        # Install the Stdout Capturer if not already installed
        if not isinstance(sys.stdout, SysStdoutCapturer):
            sys.stdout = SysStdoutCapturer(sys.stdout, self.log_buffer)

    # --- Buffering Control Methods (Used by AgentRunner) ---

    def start_buffering(self):
        """Starts a new buffering session (clears old data)."""
        self.log_buffer.clear()

    def flush_buffer(self):
        """Sends all buffered data to the mobile client."""
        self.log_buffer.flush()

    # --- Aider Method Overrides ---

    def tool_output(self, *args, **kwargs):
        """Captures tool output (e.g., 'Applied edit...') into the buffer."""
        msg = str(args[0]) if args else ""
        
        if msg:
            logger.info(f"[AIDER] {msg}")
            # Append with newline for readability in the block
            self.log_buffer.append(msg + "\n")

    def confirm_ask(self, question, default="y", **kwargs):
        """
        Auto-confirms actions and logs them to the buffer.
        """
        log_msg = f"[Auto-Confirm] {question} -> Yes\n"
        logger.info(log_msg.strip())
        
        # Verify flush status of stdout before appending to ensure order?
        # Capturer writes immediately to buffer, so order is preserved naturally
        # as long as we don't hold the lock (GIL).
        self.log_buffer.append(log_msg)
        return True

    def get_input(self, root, rel_fnames, addable_rel_fnames, commands, abs_read_only_fnames=None, edit_format=None):
        """
        Requests input from the user. 
        Flushes the buffer first so the user has context for the question.
        """
        # 1. Flush valid logs to the user
        self.flush_buffer()
        
        # 2. Send Input Request
        self.broadcast_func({
            "type": "INPUT_REQ",
            "payload": {}
        })
        
        logger.info("Waiting for user input...")
        
        # 3. Block for response
        while True:
            msg = self.input_queue.get()
            msg_type = msg.get("type")
            
            if msg_type == "REPLY":
                content = msg.get("content") or msg.get("payload")
                logger.info(f"Received Input: {content}")
                
                # Show their reply in the next log block
                self.log_buffer.append(f"> {content}\n")
                return content
                
            elif msg_type == "COMMAND":
                content = msg.get("content") or msg.get("payload")
                logger.info(f"Received Command as Input: {content}")
                return content
            else:
                logger.warning(f"Ignoring unexpected message type in get_input: {msg_type}")
