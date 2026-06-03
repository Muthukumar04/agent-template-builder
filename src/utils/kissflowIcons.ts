/**
 * Kissflow Icon catalog — mirrors the production FE picker at
 * `kf-xg-frontend/widgets/web/src/inputs/iconpicker/{const,colors}.js`.
 *
 * Stored as `{Type: "Preset", Value: {Id, Color}}` on Agent/Version docs;
 * the production app renders each icon via
 * `<domain>/media/images/channel/icons/{Id}/{Id}.svg`. We use the exact same
 * URL here so the picker in the template builder shows what the consumer
 * will eventually see.
 */

export type KissflowIconCategoryId =
	| 'general'
	| 'accounts'
	| 'sales'
	| 'hr'
	| 'product'
	| 'business'
	| 'sports';

export interface KissflowIcon {
	id: string;
	searchName: string;
}

export interface KissflowIconCategory {
	id: KissflowIconCategoryId;
	title: string;
	icons: KissflowIcon[];
}

/** Stored Color value -> approximate hex for picker preview.
 *  Production renders via CSS vars (`--kf-color-secondary-*`); these hex
 *  values are a close approximation of those tokens so the picker looks
 *  faithful without pulling in the full Kissflow design-system stylesheet.
 */
export const KISSFLOW_COLOR_HEX: Record<string, string> = {
	Color1: '#4A4A17', // secondary-one (olive)
	Color2: '#D34145', // secondary-two (strong red)
	Color3: '#EEE209', // secondary-three (yellow)
	Color4: '#FF5820', // secondary-five (orange) — note FE remaps 4->five
	Color5: '#DF4440', // secondary-four (medium red) — FE remaps 5->four
	Color6: '#66EEDB', // secondary-six (aqua)
	Color7: '#05C2CF', // secondary-seven (cyan)
	Color8: '#03ADF3', // secondary-eight (sky blue)
	Color9: '#FF6060', // secondary-nine (coral)
	Color10: '#CE6603', // secondary-ten (burnt orange)
	Color11: '#6B7280', // gray-500
};

export const KISSFLOW_COLOR_LIST: string[] = Object.keys(KISSFLOW_COLOR_HEX);

export const KISSFLOW_ICON_CATEGORIES: KissflowIconCategory[] = [
	{
		id: 'general',
		title: 'General',
		icons: [
			{ id: 'General1', searchName: 'Plugin extension puzzle' },
			{ id: 'General2', searchName: 'File document paper' },
			{ id: 'General3', searchName: "ok like thumb's up" },
			{ id: 'General4', searchName: 'user profile person member' },
			{ id: 'General5', searchName: 'Statistics bar chart' },
			{ id: 'General6', searchName: 'Bag basket shopping purchase' },
			{ id: 'General7', searchName: 'pie chart analyse segment divide cut' },
			{ id: 'General8', searchName: 'bag work office briefcase suitcase' },
			{ id: 'General9', searchName: 'star captain america shield protect save' },
			{ id: 'General10', searchName: 'list format' },
			{ id: 'General11', searchName: 'Dollar currency coin money wealth rich' },
			{ id: 'General12', searchName: 'board kanban layout panels' },
			{ id: 'General13', searchName: 'done tick completed finished checked resolved' },
			{ id: 'General14', searchName: 'degree hat education graduate graduation school college' },
			{ id: 'General15', searchName: 'umbrella protect rainy sunny' },
			{ id: 'General16', searchName: 'flower wellness being bud bloom' },
			{ id: 'General17', searchName: 'book reading person studying' },
			{ id: 'General18', searchName: 'colors palette artist painting' },
			{ id: 'General19', searchName: 'safety shield secure protection protected security' },
			{ id: 'General20', searchName: 'puzzles blocks boxes dashboard' },
			{ id: 'General21', searchName: 'banking building' },
			{ id: 'General22', searchName: 'information more details' },
			{ id: 'General23', searchName: 'shopping bag hand locked secure' },
			{ id: 'General24', searchName: 'thunder lightning charge charging fast quick speed' },
		],
	},
	{
		id: 'accounts',
		title: 'Accounting & Finance',
		icons: [
			{ id: 'Accounts1', searchName: 'money bag sack dollar cost price' },
			{ id: 'Accounts2', searchName: 'Dollar currency coin money wealth' },
			{ id: 'Accounts3', searchName: 'wallet purse' },
			{ id: 'Accounts4', searchName: 'money bag sack cost price divide' },
			{ id: 'Accounts5', searchName: 'debit atm credit visa master card' },
			{ id: 'Accounts6', searchName: 'banking building' },
			{ id: 'Accounts7', searchName: 'savings save money deposit piggy bank' },
			{ id: 'Accounts8', searchName: 'bank banking usa dollar' },
			{ id: 'Accounts9', searchName: 'graph chart bar growth profit' },
			{ id: 'Accounts10', searchName: 'rapid graph chart bar growth profit' },
			{ id: 'Accounts11', searchName: 'bright idea bulb glowing' },
			{ id: 'Accounts12', searchName: 'saving save deposit banking' },
			{ id: 'Accounts13', searchName: 'pie chart dollar finance report financial analysis' },
			{ id: 'Accounts14', searchName: 'bar chart rising rise in value dollar' },
			{ id: 'Accounts15', searchName: 'pie chart segment piece part' },
			{ id: 'Accounts16', searchName: 'bag work office briefcase suitcase' },
			{ id: 'Accounts17', searchName: 'money book dollar business note finance account financial report' },
			{ id: 'Accounts18', searchName: 'cash money currency cards' },
			{ id: 'Accounts19', searchName: 'money bag sack dollar cost price' },
			{ id: 'Accounts20', searchName: 'currency money coin stack' },
			{ id: 'Accounts21', searchName: 'currency money coin stack dollar' },
			{ id: 'Accounts22', searchName: 'bar chart graph' },
			{ id: 'Accounts23', searchName: 'financial report document mathematics note' },
			{ id: 'Accounts24', searchName: 'savings save money deposit piggy bank' },
		],
	},
	{
		id: 'sales',
		title: 'Sales & Marketing',
		icons: [
			{ id: 'Sales1', searchName: 'percentage discount offer' },
			{ id: 'Sales2', searchName: 'shopping cart' },
			{ id: 'Sales3', searchName: 'price tag label' },
			{ id: 'Sales4', searchName: 'shopping cart' },
			{ id: 'Sales5', searchName: 'percentage square' },
			{ id: 'Sales6', searchName: 'dollar price currency money sticker' },
			{ id: 'Sales7', searchName: 'star ribbon emblem badge' },
			{ id: 'Sales8', searchName: 'bag handbag purse' },
			{ id: 'Sales9', searchName: 'sound speaker voice horn noise loud' },
			{ id: 'Sales10', searchName: 'hand bag purse shopping cart' },
			{ id: 'Sales11', searchName: 'rapid growth graph bar chart trending popular upward profit' },
			{ id: 'Sales12', searchName: 'Rocket take off initialize start' },
			{ id: 'Sales13', searchName: 'movie trailer video film' },
			{ id: 'Sales14', searchName: 'champion trophy winner cup first place' },
			{ id: 'Sales15', searchName: 'pie chart analyse segment divide cut' },
			{ id: 'Sales16', searchName: 'file document growth report growth business' },
			{ id: 'Sales17', searchName: 'bar chart arrow up benefit' },
			{ id: 'Sales18', searchName: 'ticket price label discount coupon' },
			{ id: 'Sales19', searchName: 'target achievement goal objective dartboard aim' },
			{ id: 'Sales20', searchName: 'prize ribbon badge award' },
			{ id: 'Sales21', searchName: "okay like thumb's up" },
			{ id: 'Sales22', searchName: 'target board aim scope' },
			{ id: 'Sales23', searchName: 'pie chart donut' },
			{ id: 'Sales24', searchName: 'handbag purse shopping bag cart basket' },
		],
	},
	{
		id: 'hr',
		title: 'HR & Operations',
		icons: [
			{ id: 'Hr1', searchName: 'bag work office briefcase suitcase' },
			{ id: 'Hr2', searchName: 'multistorey building headquarters office apartment house' },
			{ id: 'Hr3', searchName: 'User person employee human' },
			{ id: 'Hr4', searchName: 'target goal objective dartboard aim' },
			{ id: 'Hr5', searchName: 'search find magnify magnifier glass' },
			{ id: 'Hr6', searchName: 'message user details' },
			{ id: 'Hr7', searchName: 'Folder document papers' },
			{ id: 'Hr8', searchName: 'time sandglass second hourglass second' },
			{ id: 'Hr9', searchName: 'chair seat' },
			{ id: 'Hr10', searchName: 'documents duplicate copy' },
			{ id: 'Hr11', searchName: 'Shield award prize' },
			{ id: 'Hr12', searchName: 'bonus card card' },
			{ id: 'Hr13', searchName: 'verify setting gear approved checked tool' },
			{ id: 'Hr14', searchName: 'calendar task done appointment approved event verify date' },
			{ id: 'Hr15', searchName: 'user person people groups crowd' },
			{ id: 'Hr16', searchName: 'done tick completed finished checked' },
			{ id: 'Hr17', searchName: 'Flow flow diagram classification classify' },
			{ id: 'Hr18', searchName: 'stamp mark seal wax seal business stamp' },
			{ id: 'Hr19', searchName: 'Laptop system computer pc notebook' },
			{ id: 'Hr20', searchName: 'People partner person pair joint' },
			{ id: 'Hr21', searchName: 'Gear settings configuration configure' },
			{ id: 'Hr22', searchName: 'globe www server internet network' },
			{ id: 'Hr23', searchName: 'User settings user management manage' },
			{ id: 'Hr24', searchName: 'Employee employer user person businessman' },
		],
	},
	{
		id: 'product',
		title: 'Production & Manufacturing',
		icons: [
			{ id: 'Product1', searchName: 'building apartment' },
			{ id: 'Product2', searchName: 'Factory industry manufacturing plant power plant production' },
			{ id: 'Product3', searchName: 'shipping shipment ship cargo delivery' },
			{ id: 'Product4', searchName: 'lorry truck van transportation delivery' },
			{ id: 'Product5', searchName: 'Gear settings configuration configure' },
			{ id: 'Product6', searchName: 'box parcel delivery order' },
			{ id: 'Product7', searchName: 'Factory industry manufacturing plant power plant production' },
			{ id: 'Product8', searchName: 'settings gear safety security protection' },
			{ id: 'Product9', searchName: 'screw driver spanner issue problem troubleshooting service maintenance' },
			{ id: 'Product10', searchName: 'robot assembly robot automation automatic robot machine' },
			{ id: 'Product11', searchName: 'crane machine' },
			{ id: 'Product12', searchName: 'geometry divider compass' },
			{ id: 'Product13', searchName: 'industry manufacturing plant power production cloud connected advanced factory' },
			{ id: 'Product14', searchName: 'Factory industry manufacturing plant power production' },
			{ id: 'Product15', searchName: 'bag work office briefcase suitcase' },
			{ id: 'Product16', searchName: 'Power generation production plant nuclear industrial smoke' },
			{ id: 'Product17', searchName: 'box parcel delivery order' },
			{ id: 'Product18', searchName: 'lorry truck van transportation delivery' },
			{ id: 'Product19', searchName: 'delivered lorry truck van transportation delivery' },
			{ id: 'Product20', searchName: 'Rocket take off initialize start' },
			{ id: 'Product21', searchName: 'construction helmet safety industrial worker cap' },
			{ id: 'Product22', searchName: 'to do list checklist pad' },
			{ id: 'Product23', searchName: 'assembly line setting conveyor production manufacture' },
			{ id: 'Product24', searchName: 'gear settings configuration configure' },
		],
	},
	{
		id: 'business',
		title: 'Business',
		icons: [
			{ id: 'Business1', searchName: 'bag briefcase suitcase' },
			{ id: 'Business2', searchName: 'round table conference meeting' },
			{ id: 'Business3', searchName: 'trophy cup' },
			{ id: 'Business4', searchName: 'target dartboard' },
			{ id: 'Business5', searchName: 'prize badge ribbon' },
			{ id: 'Business6', searchName: 'hand shake' },
			{ id: 'Business7', searchName: 'calculator' },
			{ id: 'Business8', searchName: 'idea bulb glow' },
			{ id: 'Business9', searchName: 'graph bar chart trending growth profit' },
			{ id: 'Business10', searchName: 'chart pie chart donut pie chart donut chart' },
			{ id: 'Business11', searchName: 'target goal objective dartboard aim' },
			{ id: 'Business12', searchName: 'bar bar chart growth chart' },
			{ id: 'Business13', searchName: 'report document business report business data' },
			{ id: 'Business14', searchName: 'money bag money sack dollar cost price' },
			{ id: 'Business15', searchName: 'graph bar chart stock market growth profit' },
			{ id: 'Business16', searchName: 'Rocket take off' },
			{ id: 'Business17', searchName: 'card id card identity card identity proof id proof' },
			{ id: 'Business18', searchName: 'Gear settings configuration configure set' },
			{ id: 'Business19', searchName: 'Employee employer user person businessman' },
			{ id: 'Business20', searchName: 'wallet purse' },
			{ id: 'Business21', searchName: 'partnership friendship hand shake deal agreement' },
			{ id: 'Business22', searchName: 'projector finance report board chart business report' },
			{ id: 'Business23', searchName: 'bar chart chart bar bar graph' },
			{ id: 'Business24', searchName: 'globe www server internet network' },
		],
	},
	{
		id: 'sports',
		title: 'Sports & Entertainment',
		icons: [
			{ id: 'Sports1', searchName: 'ball sport basketball play game' },
			{ id: 'Sports2', searchName: 'cycling riding bicycle bike workout' },
			{ id: 'Sports3', searchName: 'dumb bells exercise workout gym fitness' },
			{ id: 'Sports4', searchName: 'football American football rugby' },
			{ id: 'Sports5', searchName: 'sport basketball play game' },
			{ id: 'Sports6', searchName: 'champion trophy winner cup first place' },
			{ id: 'Sports7', searchName: 'champion trophy winner cup first place' },
			{ id: 'Sports8', searchName: 'shuttle cock badminton fly smash sport' },
			{ id: 'Sports9', searchName: 'table tennis player sport game' },
			{ id: 'Sports10', searchName: 'shoe run walk jog sneaker' },
			{ id: 'Sports11', searchName: 'action cut movie film clapperboard' },
			{ id: 'Sports12', searchName: 'popcorn movie entertainment snack' },
			{ id: 'Sports13', searchName: 'video recorder video camera direct film movie' },
			{ id: 'Sports14', searchName: 'tent circus circus tent' },
			{ id: 'Sports15', searchName: 'ticket movie ticket' },
			{ id: 'Sports16', searchName: 'camera photoshoot capture snapshot picture' },
			{ id: 'Sports17', searchName: 'headphone earphone noise cancellation hear music' },
			{ id: 'Sports18', searchName: 'music play song sound entertainment' },
			{ id: 'Sports19', searchName: 'joystick video game playstation xbox entertainment' },
			{ id: 'Sports20', searchName: 'puzzle extension plugin piece' },
			{ id: 'Sports21', searchName: 'game chessboard knight horse chess coin' },
			{ id: 'Sports22', searchName: 'winner 1st place first position medal' },
			{ id: 'Sports23', searchName: 'helmet baseball sport cap hat' },
			{ id: 'Sports24', searchName: 'Steering wheel driver car automobile turn' },
		],
	},
];

export const DEFAULT_KISSFLOW_ICON_ID = 'General1';
export const DEFAULT_KISSFLOW_COLOR = 'Color8';

/** Resolves the Kissflow CDN URL for an icon given the current account's domain.
 *  Mirrors the production pattern: `<domain>/media/images/channel/icons/{Id}/{Id}.svg`.
 */
export function getKissflowIconUrl(domain: string, iconId: string): string {
	const cleanDomain = domain.replace(/\/$/, '');
	const prefix = cleanDomain.startsWith('http') ? cleanDomain : `https://${cleanDomain}`;
	return `${prefix}/media/images/channel/icons/${iconId}/${iconId}.svg`;
}
