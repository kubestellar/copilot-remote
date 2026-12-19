import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TodoPanel from '../components/TodoPanel';
import SwarmPopover from '../components/SwarmPopover';
import { NewSessionDialog } from '../components/NewSessionDialog';
import type { TodoItem } from '../types';

const item: TodoItem = {
  id: 'todo-1',
  description: 'Run tests',
  status: 'pending',
  assignedTileId: null,
  assignedTileName: null,
  createdAt: '2026-03-09T00:00:00Z',
  startedAt: null,
  completedAt: null,
};

const todoProps = {
  items: [item],
  tabs: [],
  todoMode: false,
  onAddItem: vi.fn(),
  onRemoveItem: vi.fn(),
  onRetryItem: vi.fn(),
  onStopRecurring: vi.fn(),
  onSetRecurring: vi.fn(),
  onRunNow: vi.fn(),
  onUpdateItemText: vi.fn(),
  onToggleTodoMode: vi.fn(),
  onClearCompleted: vi.fn(),
  onReorderItem: vi.fn(),
};

describe('Accessible control names', () => {
  it('names the todo queue input and exposes toggle states', () => {
    const { rerender } = render(<TodoPanel {...todoProps} />);
    expect(screen.getByRole('textbox', { name: 'Add command' })).toBeInTheDocument();

    const autoDispatch = screen.getByRole('button', { name: 'Auto-dispatch' });
    expect(autoDispatch).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(autoDispatch);
    expect(todoProps.onToggleTodoMode).toHaveBeenCalledOnce();
    rerender(<TodoPanel {...todoProps} todoMode />);
    expect(autoDispatch).toHaveAttribute('aria-pressed', 'true');

    const recurring = screen.getByRole('button', { name: 'Recurring command' });
    expect(recurring).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(recurring);
    expect(recurring).toHaveAttribute('aria-pressed', 'true');
  });

  it('names the prompt editor and its close button', () => {
    render(<TodoPanel {...todoProps} />);
    fireEvent.doubleClick(screen.getByText(item.description));

    expect(screen.getByRole('textbox', { name: 'Edit prompt' })).toHaveValue(item.description);
    fireEvent.click(screen.getByRole('button', { name: 'Close prompt editor' }));
    expect(screen.queryByRole('textbox', { name: 'Edit prompt' })).not.toBeInTheDocument();
  });

  it('names the swarm controls without changing their behavior', () => {
    const swarm = {
      enabled: true,
      keyCount: 0,
      tunnelRunning: true,
      tunnelUrl: 'https://example.com',
      tunnelProvider: null,
      loading: false,
      error: null,
      refresh: vi.fn(),
      toggleEnabled: vi.fn(),
      generateKey: vi.fn(),
      listKeys: vi.fn(),
      revokeKey: vi.fn(),
      startTunnel: vi.fn(),
      stopTunnel: vi.fn(),
    };
    render(<SwarmPopover swarm={swarm} onClose={vi.fn()} />);
    expect(screen.getByRole('textbox', { name: 'Invite key label' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy tunnel URL' })).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Swarm mode' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(toggle);
    expect(swarm.toggleEnabled).toHaveBeenCalledWith(false);
  });

  it('associates the new session fields with their visible labels', () => {
    render(<NewSessionDialog onClose={vi.fn()} onCreated={vi.fn()} />);
    expect(screen.getByRole('textbox', { name: 'Prompt' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Working Directory' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Resume Session ID' })).toBeInTheDocument();
  });
});
