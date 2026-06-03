/**
 * LLM config editor — provider segmented control + model + temperature + max tokens.
 * Restyled with Kissflow primary-500 accent (replacing previous agent-purple).
 */

import type { LLMConfig, LLMProvider } from '../../types';
import { LLM_PROVIDERS, LLM_MODELS } from '../../config';
import { AGENT_LIMITS } from '../../types';

interface LLMConfigEditorProps {
	value: LLMConfig;
	onChange: (config: LLMConfig) => void;
	readOnly?: boolean;
}

function temperatureLabel(t: number): string {
	if (t < 0.4) return 'Focused';
	if (t < 0.85) return 'Measured';
	if (t < 1.25) return 'Balanced';
	if (t < 1.65) return 'Imaginative';
	return 'Creative';
}

export function LLMConfigEditor({ value, onChange, readOnly }: LLMConfigEditorProps) {
	const models = LLM_MODELS[value.Provider] || [];
	const tempPct =
		((value.Temperature - AGENT_LIMITS.TEMPERATURE_MIN) /
			(AGENT_LIMITS.TEMPERATURE_MAX - AGENT_LIMITS.TEMPERATURE_MIN)) *
		100;

	const setProvider = (p: LLMProvider) => {
		const firstModel = LLM_MODELS[p]?.[0]?.value || '';
		onChange({ ...value, Provider: p, Model: firstModel });
	};

	return (
		<div className="flex flex-col gap-24">
			<div>
				<h3 className="h6600">Model</h3>
				<p className="small mt-4">Choose the language model that powers this agent.</p>
			</div>

			{/* Provider segmented control */}
			<div>
				<div className="smallplus600 text-gray-700 mb-8">Provider</div>
				<div className="grid grid-cols-3 gap-8">
					{LLM_PROVIDERS.map((p) => {
						const active = p.value === value.Provider;
						return (
							<button
								key={p.value}
								type="button"
								disabled={!p.available || readOnly}
								onClick={() => p.available && setProvider(p.value)}
								className={`relative px-16 py-12 rounded-lg border text-13 font-medium transition-colors text-left ${
									active
										? 'border-primary-500 bg-primary-100 text-primary-700'
										: p.available
											? 'border-kf-border bg-white text-gray-900 hover:border-gray-500'
											: 'border-kf-border bg-gray-100 text-gray-500 cursor-not-allowed'
								}`}
							>
								<div className="flex items-center justify-between gap-8">
									<span className="truncate">{p.label}</span>
									{active && (
										<span className="w-6 h-6 rounded-full bg-primary-500" />
									)}
									{!p.available && (
										<span className="tiny600 px-6 py-2 rounded-full bg-gray-200 text-gray-700 uppercase tracking-wider">
											Soon
										</span>
									)}
								</div>
							</button>
						);
					})}
				</div>
			</div>

			{/* Model dropdown */}
			<div>
				<label className="smallplus600 text-gray-700 mb-8 block">Model</label>
				<select
					value={value.Model}
					onChange={(e) => onChange({ ...value, Model: e.target.value })}
					disabled={readOnly || models.length === 0}
					className="w-full h-36 px-12 bg-white border border-kf-border rounded text-13 text-gray-900 focus:outline-none focus:border-primary-500 transition-colors disabled:bg-gray-100"
				>
					{models.map((m) => (
						<option key={m.value} value={m.value}>
							{m.label}
						</option>
					))}
					{models.length === 0 && <option value="">No models available</option>}
				</select>
			</div>

			{/* Temperature slider */}
			<div>
				<div className="flex items-baseline justify-between mb-12">
					<label className="smallplus600 text-gray-700">Temperature</label>
					<div className="flex items-baseline gap-8">
						<span className="tiny text-gray-500 uppercase tracking-wider">
							{temperatureLabel(value.Temperature)}
						</span>
						<span className="font-mono text-14 font-semibold text-primary-600 tabular-nums">
							{value.Temperature.toFixed(2)}
						</span>
					</div>
				</div>

				<div className="relative h-24 flex items-center">
					<div className="absolute inset-x-0 h-6 rounded-full bg-gray-200" aria-hidden="true" />
					<div
						className="absolute h-6 rounded-full bg-primary-500"
						style={{ width: `${tempPct}%`, left: 0 }}
						aria-hidden="true"
					/>
					<input
						type="range"
						min={AGENT_LIMITS.TEMPERATURE_MIN}
						max={AGENT_LIMITS.TEMPERATURE_MAX}
						step={0.05}
						value={value.Temperature}
						disabled={readOnly}
						onChange={(e) => onChange({ ...value, Temperature: parseFloat(e.target.value) })}
						className="temperature-slider relative z-10 w-full h-24 bg-transparent cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
						aria-label="Temperature"
					/>
				</div>

				<div className="flex items-center justify-between text-10 text-gray-500 mt-6">
					<span>0 — Focused</span>
					<span>1 — Balanced</span>
					<span>2 — Creative</span>
				</div>
			</div>

			{/* Max tokens */}
			<div>
				<label className="smallplus600 text-gray-700 mb-8 block">Max output tokens</label>
				<div className="flex items-center gap-8">
					<div className="relative">
						<input
							type="number"
							min={1}
							max={AGENT_LIMITS.MAX_TOKENS_UPPER}
							value={value.MaxTokens}
							readOnly={readOnly}
							onChange={(e) =>
								onChange({
									...value,
									MaxTokens: Math.max(1, parseInt(e.target.value || '0', 10) || 0),
								})
							}
							className="w-[140px] h-36 pl-12 pr-48 bg-white border border-kf-border rounded text-13 text-gray-900 tabular-nums focus:outline-none focus:border-primary-500 transition-colors"
						/>
						<span className="absolute right-12 top-1/2 -translate-y-1/2 text-10 uppercase tracking-wider text-gray-500 pointer-events-none">
							tokens
						</span>
					</div>
					<div className="flex items-center gap-4">
						{[1024, 2048, 4096, 8192].map((preset) => (
							<button
								key={preset}
								type="button"
								disabled={readOnly}
								onClick={() => onChange({ ...value, MaxTokens: preset })}
								className={`text-11 font-medium px-8 py-4 rounded transition-colors ${
									value.MaxTokens === preset
										? 'bg-primary-100 text-primary-700'
										: 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
								} disabled:opacity-50 disabled:cursor-not-allowed`}
							>
								{preset >= 1024 ? `${preset / 1024}k` : preset}
							</button>
						))}
					</div>
				</div>
				<p className="tiny text-gray-500 mt-8">
					Hard cap on the response length. Default 2048, max{' '}
					{AGENT_LIMITS.MAX_TOKENS_UPPER.toLocaleString()}.
				</p>
			</div>
		</div>
	);
}
