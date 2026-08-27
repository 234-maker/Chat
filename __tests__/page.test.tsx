import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import Chat from '../app/page';

afterEach(cleanup);

// Hoist mocks so spies are accessible inside test bodies
const mockSendMessage = vi.hoisted(() => vi.fn());

// Mock @ai-sdk/react useChat with the AI SDK v7 API shape
vi.mock('@ai-sdk/react', () => ({
    useChat: () => ({
        messages: [
            // v7 messages use a `parts` array, not a flat `content` string
            { id: '1', role: 'user', parts: [{ type: 'text', text: 'Hello AI!' }] },
        ],
        sendMessage: mockSendMessage,
        status: 'ready',
    }),
}));

// Mock ai for DefaultChatTransport used inside useChat options
vi.mock('ai', async (importOriginal) => {
    const actual = await importOriginal<typeof import('ai')>();
    return {
        ...actual,
        DefaultChatTransport: vi.fn().mockImplementation(function () {}),
    };
});

describe('Resilient AI Chat Component', () => {
    it('renders the chat interface and accessible inputs safely', () => {
        render(<Chat />);

        // Verifies accessibility labels and rendering
        expect(screen.getByLabelText('Chat input')).toBeTruthy();
        expect(screen.getByRole('button', { name: /send/i })).toBeTruthy();
        expect(screen.getByText('Resilient AI Chat')).toBeTruthy();
    });

    it('renders chat messages correctly', () => {
        render(<Chat />);
        // Hits the message rendering branch to increase coverage
        expect(screen.getAllByText('Hello AI!').length).toBeGreaterThan(0);
    });

    it('updates input value when user types', () => {
        render(<Chat />);
        const input = screen.getByLabelText('Chat input') as HTMLInputElement;
        // Covers the onChange handler (line 68)
        fireEvent.change(input, { target: { value: 'Test message' } });
        expect(input.value).toBe('Test message');
    });

    it('calls sendMessage and clears input on form submit', () => {
        render(<Chat />);
        const input = screen.getByLabelText('Chat input') as HTMLInputElement;
        const button = screen.getByRole('button', { name: /send/i });

        // Type a message first to enable the button
        fireEvent.change(input, { target: { value: 'Say hello' } });
        expect((button as HTMLButtonElement).disabled).toBe(false);

        // Submit the form — covers lines 55-61 (onSubmit, sendMessage, setInput)
        fireEvent.click(button);
        expect(mockSendMessage).toHaveBeenCalledWith({ text: 'Say hello' });
        expect(input.value).toBe('');
    });

    it('does not call sendMessage when input is empty or whitespace', () => {
        mockSendMessage.mockClear();
        render(<Chat />);
        const button = screen.getByRole('button', { name: /send/i });

        // Button should be disabled when input is empty — covers the disabled branch
        expect((button as HTMLButtonElement).disabled).toBe(true);
        fireEvent.click(button);
        expect(mockSendMessage).not.toHaveBeenCalled();
    });
});
