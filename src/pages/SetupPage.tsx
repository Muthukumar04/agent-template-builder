/**
 * Setup page — credential entry on first launch.
 * Restyled to Kissflow tokens (clean white card on gray surface,
 * matching the login pattern used across the product).
 */

import { useState } from 'react';
import { storage, Credentials } from '../utils/storage';
import { Input } from '../components/common/Input';
import { Spinner } from '../components/common/Spinner';
import { Button } from '../components/common/Button';

interface SetupPageProps {
	onSetupComplete: () => void;
}

export function SetupPage({ onSetupComplete }: SetupPageProps) {
	const [credentials, setCredentials] = useState<Credentials>({
		domain: '',
		accountId: '',
		accessKeyId: '',
		accessKeySecret: '',
	});
	const [testing, setTesting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleChange =
		(field: keyof Credentials) => (e: React.ChangeEvent<HTMLInputElement>) => {
			setCredentials((prev) => ({ ...prev, [field]: e.target.value }));
			setError(null);
		};

	const isValid = () =>
		credentials.domain.trim() !== '' &&
		credentials.accountId.trim() !== '' &&
		credentials.accessKeyId.trim() !== '' &&
		credentials.accessKeySecret.trim() !== '';

	const normalizedDomain = () => {
		let d = credentials.domain.trim();
		if (!d.startsWith('http://') && !d.startsWith('https://')) d = `https://${d}`;
		return d.replace(/\/$/, '');
	};

	const testConnection = async (): Promise<void> => {
		storage.setCredentials(credentials);
		const useProxy = import.meta.env.DEV;
		const baseUrl = useProxy ? '' : normalizedDomain();
		const headers: Record<string, string> = {
			'X-Access-Key-Id': credentials.accessKeyId,
			'X-Access-Key-Secret': credentials.accessKeySecret,
			'Content-Type': 'application/json',
		};
		if (useProxy) headers['X-Target-Domain'] = credentials.domain;

		try {
			const response = await fetch(
				`${baseUrl}/agent/2/${credentials.accountId}/agent?page_size=1`,
				{ headers },
			);
			if (!response.ok) {
				const data = await response.json().catch(() => ({}));
				throw new Error(data.Message || `HTTP ${response.status}: invalid credentials or account`);
			}
		} catch (err) {
			storage.clearCredentials();
			throw err;
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!isValid()) {
			setError('All fields are required');
			return;
		}
		setTesting(true);
		setError(null);
		try {
			await testConnection();
			onSetupComplete();
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Connection test failed');
		} finally {
			setTesting(false);
		}
	};

	const handleSkip = () => {
		if (!isValid()) {
			setError('All fields are required');
			return;
		}
		storage.setCredentials(credentials);
		onSetupComplete();
	};

	return (
		<div className="min-h-screen flex items-center justify-center p-24 bg-surface">
			<div className="w-full max-w-[440px]">
				{/* Brand */}
				<div className="text-center mb-32">
					<div className="inline-flex items-center justify-center w-48 h-48 rounded-xl bg-primary-500 mb-20">
						<svg
							className="w-24 h-24 text-white"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth={1.8}
							strokeLinecap="round"
							strokeLinejoin="round"
						>
							<path d="M12 2a10 10 0 110 20 10 10 0 010-20z M12 6v6l4 2" />
						</svg>
					</div>
					<div className="tiny600 text-gray-500 uppercase tracking-wider mb-6">
						Agent Studio
					</div>
					<h1 className="h3600 text-gray-900">Template Builder</h1>
					<p className="small mt-8 max-w-[320px] mx-auto">
						Author the agent templates your customers will configure inside their flows.
					</p>
				</div>

				{/* Form card */}
				<div className="bg-white rounded-xl shadow-kf-300 p-24 flex flex-col gap-16">
					<form onSubmit={handleSubmit} className="flex flex-col gap-16">
						<Input
							label="Domain"
							value={credentials.domain}
							onChange={handleChange('domain')}
							placeholder="kfdw-084.integrationqa.zingworks.com"
							disabled={testing}
							helpText="Your Kissflow account URL"
						/>
						<Input
							label="Account ID"
							value={credentials.accountId}
							onChange={handleChange('accountId')}
							placeholder="AcXXXXXXXXXX"
							disabled={testing}
						/>
						<Input
							label="Access Key ID"
							value={credentials.accessKeyId}
							onChange={handleChange('accessKeyId')}
							placeholder="AkXXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
							disabled={testing}
						/>
						<Input
							label="Access Key Secret"
							type="password"
							value={credentials.accessKeySecret}
							onChange={handleChange('accessKeySecret')}
							placeholder="Your access key secret"
							disabled={testing}
						/>

						{error && (
							<div className="p-12 bg-kf-red-100 border border-kf-red-300 rounded">
								<p className="small text-kf-red-600">{error}</p>
							</div>
						)}

						<div className="pt-4 flex flex-col gap-8">
							<Button
								type="submit"
								variant="primary"
								disabled={testing || !isValid()}
								className="w-full"
							>
								{testing ? (
									<span className="inline-flex items-center justify-center gap-8">
										<Spinner size="sm" color="gray" />
										Testing connection…
									</span>
								) : (
									'Connect'
								)}
							</Button>
							<button
								type="button"
								onClick={handleSkip}
								disabled={testing || !isValid()}
								className="small text-gray-500 hover:text-gray-900 disabled:opacity-50 py-4 transition-colors"
							>
								Skip connection test
							</button>
						</div>
					</form>

					<div className="pt-12 border-t border-kf-border">
						<p className="tiny text-gray-500 text-center">
							Generate access keys from{' '}
							<span className="font-semibold text-gray-700">
								Settings → API Authentication
							</span>{' '}
							in your Kissflow account.
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
