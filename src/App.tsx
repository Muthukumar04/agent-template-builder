/**
 * Agent Template Builder — single-purpose app.
 */

import { useState, useCallback, useEffect } from 'react';
import { TopBar } from './components/layout/TopBar';
import { SetupPage } from './pages/SetupPage';
import { TemplateListPage } from './pages/TemplateListPage';
import { TemplateEditorPage } from './pages/TemplateEditorPage';
import { ToastContainer } from './components/common/ToastContainer';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { useToast } from './hooks/useToast';
import { storage } from './utils/storage';
import type { Agent } from './types';

function App() {
	const [isAuthenticated, setIsAuthenticated] = useState(() => storage.hasCredentials());
	const [editingAgentId, setEditingAgentId] = useState<string | null>(() =>
		storage.getSelectedAgentId(),
	);

	const { toasts, removeToast, success, error } = useToast();

	useEffect(() => {
		storage.setSelectedAgentId(editingAgentId);
	}, [editingAgentId]);

	const handleSetupComplete = useCallback(() => {
		setIsAuthenticated(true);
	}, []);

	const handleLogout = useCallback(() => {
		storage.clearCredentials();
		setIsAuthenticated(false);
		setEditingAgentId(null);
	}, []);

	const handleSelectAgent = useCallback((agent: Agent) => {
		setEditingAgentId(agent._id);
	}, []);

	const handleBackToList = useCallback(() => {
		setEditingAgentId(null);
	}, []);

	if (!isAuthenticated) {
		return <SetupPage onSetupComplete={handleSetupComplete} />;
	}

	return (
		<div className="h-screen flex flex-col bg-surface">
			<TopBar onLogout={handleLogout} />

			<main className="flex-1 overflow-y-auto">
				<ErrorBoundary>
					{editingAgentId ? (
						<TemplateEditorPage
							agentId={editingAgentId}
							onBack={handleBackToList}
							onSuccess={success}
							onError={error}
						/>
					) : (
						<TemplateListPage
							onSelect={handleSelectAgent}
							onSuccess={success}
							onError={error}
						/>
					)}
				</ErrorBoundary>
			</main>

			<ToastContainer toasts={toasts} onRemove={removeToast} />
		</div>
	);
}

export default App;
