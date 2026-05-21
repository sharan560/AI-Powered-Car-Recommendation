from typing import List, Dict, Any
from backend.app.config import MAX_HISTORY_TURNS

class ChatMemory:
    def __init__(self):
        # Maps session_id -> list of {"role": str, "content": str} messages
        self.sessions: Dict[str, List[Dict[str, str]]] = {}

    def get_history(self, session_id: str) -> List[Dict[str, str]]:
        """Retrieves conversational messages for the given session ID."""
        if session_id not in self.sessions:
            self.sessions[session_id] = []
        return self.sessions[session_id]

    def add_message(self, session_id: str, role: str, content: str):
        """Appends a new message to the memory store and truncates based on sliding window size."""
        if session_id not in self.sessions:
            self.sessions[session_id] = []
        
        self.sessions[session_id].append({"role": role, "content": content})
        
        # Each turn has 1 user message and 1 assistant message, so double the depth
        max_messages = MAX_HISTORY_TURNS * 2
        if len(self.sessions[session_id]) > max_messages:
            self.sessions[session_id] = self.sessions[session_id][-max_messages:]

    def get_formatted_history(self, session_id: str) -> str:
        """Formats the chat history for simple prompt insertion."""
        history = self.get_history(session_id)
        if not history:
            return "No previous conversation history."
        
        lines = []
        for msg in history:
            role_label = "User" if msg["role"] == "user" else "Assistant"
            lines.append(f"{role_label}: {msg['content']}")
        return "\n".join(lines)

    def clear(self, session_id: str):
        """Resets the history for a specific session."""
        if session_id in self.sessions:
            self.sessions[session_id] = []

# Instantiate global memory store
memory_store = ChatMemory()
