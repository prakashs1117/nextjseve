'use client';

import { useState, useRef, useEffect } from 'react';

interface MentionInputProps {
  value: string;
  onChange: (value: string) => void;
  eventId?: string;
  placeholder?: string;
  className?: string;
}

export function MentionInput({ value, onChange, eventId, placeholder, className }: MentionInputProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [mentionQuery, setMentionQuery] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (mentionQuery.length >= 2) {
      searchUsers(mentionQuery);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [mentionQuery]);

  const searchUsers = async (query: string) => {
    try {
      const url = eventId
        ? `/api/v1/users/search?q=${query}&eventId=${eventId}`
        : `/api/v1/users/search?q=${query}`;
      const res = await fetch(url);
      const data = await res.json();
      setSuggestions(data.users || []);
      setShowSuggestions(data.users?.length > 0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const cursor = e.target.selectionStart;
    onChange(newValue);
    setCursorPosition(cursor);

    // Check if user is typing a mention
    const textBeforeCursor = newValue.slice(0, cursor);
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/);

    if (mentionMatch) {
      setMentionQuery(mentionMatch[1]);
    } else {
      setMentionQuery('');
      setShowSuggestions(false);
    }
  };

  const insertMention = (username: string) => {
    const textBeforeCursor = value.slice(0, cursorPosition);
    const textAfterCursor = value.slice(cursorPosition);
    const beforeMention = textBeforeCursor.replace(/@\w*$/, '');
    const newValue = `${beforeMention}@${username} ${textAfterCursor}`;
    onChange(newValue);
    setShowSuggestions(false);
    setMentionQuery('');

    // Refocus textarea
    setTimeout(() => {
      if (textareaRef.current) {
        const newCursor = beforeMention.length + username.length + 2;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newCursor, newCursor);
      }
    }, 0);
  };

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={className}
        rows={4}
      />

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {suggestions.map(user => (
            <button
              key={user.id}
              type="button"
              onClick={() => insertMention(user.username)}
              className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-700 text-left"
            >
              {user.image ? (
                <img src={user.image} alt={user.username} className="w-8 h-8 rounded-full" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-theme-primary text-white flex items-center justify-center text-sm font-semibold">
                  {user.username[0].toUpperCase()}
                </div>
              )}
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">@{user.username}</div>
                {user.designation && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">{user.designation}</div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
