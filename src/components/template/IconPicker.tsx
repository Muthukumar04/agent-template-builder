/**
 * Icon picker — port of the Kissflow production picker
 * (kf-xg-frontend/widgets/web/src/inputs/iconpicker/{const,colors,index,iconpicker.css}.js).
 *
 * Layout matches production:
 *   - 32px color circles, currently-selected has a tick
 *   - 1px gray-300 horizontal divider
 *   - Search field (matches our SearchInput primitive)
 *   - Category tabs (small Tabs) — General / Accounting / Sales / HR / Production / Business / Sports
 *   - 8-column grid of 28px icon tiles fetched from `<domain>/media/images/channel/icons/{Id}/{Id}.svg`
 *
 * No Custom tab — agent templates are preset-only (PM decision 2026-03-08).
 */

import { useMemo, useState } from 'react';
import {
	DEFAULT_KISSFLOW_COLOR,
	DEFAULT_KISSFLOW_ICON_ID,
	KISSFLOW_COLOR_HEX,
	KISSFLOW_COLOR_LIST,
	KISSFLOW_ICON_CATEGORIES,
	KissflowIconCategoryId,
	getKissflowIconUrl,
} from '../../utils/kissflowIcons';
import { storage } from '../../utils/storage';
import { SearchInput } from '../common/SearchInput';
import { Tabs } from '../common/Tabs';
import type { AgentIcon } from '../../types';

interface IconPickerProps {
	value: AgentIcon | undefined;
	onChange: (icon: AgentIcon) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
	const selectedIconId = value?.Value?.Id || DEFAULT_KISSFLOW_ICON_ID;
	const selectedColor = value?.Value?.Color || DEFAULT_KISSFLOW_COLOR;
	const domain = storage.getCredentials()?.domain || '';

	const [activeCategory, setActiveCategory] = useState<KissflowIconCategoryId>('general');
	const [search, setSearch] = useState('');

	const update = (next: Partial<{ Id: string; Color: string }>) => {
		onChange({
			Type: 'Preset',
			Value: {
				Id: next.Id ?? selectedIconId,
				Color: next.Color ?? selectedColor,
			},
		});
	};

	const visibleIcons = useMemo(() => {
		const term = search.trim().toLowerCase();
		if (!term) {
			const cat = KISSFLOW_ICON_CATEGORIES.find((c) => c.id === activeCategory);
			return cat?.icons || [];
		}
		return KISSFLOW_ICON_CATEGORIES.flatMap((c) =>
			c.icons.filter((i) => i.searchName.toLowerCase().includes(term)),
		);
	}, [search, activeCategory]);

	const selectedHex = KISSFLOW_COLOR_HEX[selectedColor] || KISSFLOW_COLOR_HEX[DEFAULT_KISSFLOW_COLOR];

	return (
		<div className="w-full max-w-[380px] bg-white rounded-xl space-y-16">
			{/* Color swatch row */}
			<div>
				<div className="smallplus600 text-gray-700 mb-8">Color</div>
				<div className="flex gap-8 flex-wrap">
					{KISSFLOW_COLOR_LIST.map((colorKey) => {
						const hex = KISSFLOW_COLOR_HEX[colorKey];
						const active = colorKey === selectedColor;
						return (
							<button
								key={colorKey}
								type="button"
								onClick={() => update({ Color: colorKey })}
								title={colorKey}
								className={`w-28 h-28 rounded-full inline-flex items-center justify-center text-white transition-transform duration-150 ${
									active ? 'scale-110' : 'hover:scale-105'
								}`}
								style={{ backgroundColor: hex }}
							>
								{active && (
									<svg viewBox="0 0 16 16" className="w-14 h-14" fill="none" stroke="currentColor" strokeWidth={2.5}>
										<path d="M3 8l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
									</svg>
								)}
							</button>
						);
					})}
				</div>
			</div>

			<div className="h-px bg-kf-border" />

			{/* Search */}
			<SearchInput
				value={search}
				onChange={setSearch}
				placeholder="Search by name or category"
			/>

			{/* Category tabs — hidden while searching */}
			{!search && (
				<Tabs
					size="small"
					items={KISSFLOW_ICON_CATEGORIES.map((c) => ({ id: c.id, label: c.title }))}
					activeId={activeCategory}
					onChange={(id) => setActiveCategory(id as KissflowIconCategoryId)}
				/>
			)}

			{/* Icon grid — uses mask-image to paint the SVG in the selected color
			    when active, gray-500 when inactive. */}
			<div className="max-h-[260px] overflow-y-auto pr-4">
				{visibleIcons.length === 0 ? (
					<div className="small text-gray-500 text-center py-24">
						No icons match "{search}"
					</div>
				) : (
					<div className="grid grid-cols-8 gap-12">
						{visibleIcons.map((icon) => {
							const active = icon.id === selectedIconId;
							const url = domain ? getKissflowIconUrl(domain, icon.id) : '';
							const fill = active ? selectedHex : 'var(--kf-color-gray-700)';
							return (
								<button
									key={icon.id}
									type="button"
									onClick={() => update({ Id: icon.id })}
									title={icon.searchName}
									className="w-28 h-28 rounded inline-flex items-center justify-center transition-colors hover:bg-gray-100"
									style={active ? { backgroundColor: `${selectedHex}1A` } : undefined}
								>
									{url ? (
										<span
											className="inline-block w-16 h-16"
											aria-label={icon.id}
											role="img"
											style={{
												WebkitMaskImage: `url("${url}")`,
												maskImage: `url("${url}")`,
												WebkitMaskRepeat: 'no-repeat',
												maskRepeat: 'no-repeat',
												WebkitMaskPosition: 'center',
												maskPosition: 'center',
												WebkitMaskSize: 'contain',
												maskSize: 'contain',
												backgroundColor: fill,
											}}
										/>
									) : (
										<span className="text-10 text-gray-500">{icon.id.slice(0, 4)}</span>
									)}
								</button>
							);
						})}
					</div>
				)}
			</div>
		</div>
	);
}
