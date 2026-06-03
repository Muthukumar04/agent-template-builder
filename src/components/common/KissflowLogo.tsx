/**
 * Kissflow brand mark — verbatim port of the production logo
 * (kf-xg-frontend/base/web/src/components/topnav/icons/logo.svg).
 *
 * The four ellipses represent Kissflow's brand palette: brand blue, green,
 * pink, and orange. Size via the `size` prop (rendered as a square box;
 * the SVG's intrinsic 88.5 × 76.8 viewBox is preserved-aspect inside).
 */

interface KissflowLogoProps {
	size?: number;
	className?: string;
}

export function KissflowLogo({ size = 28, className = '' }: KissflowLogoProps) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 88.5 76.8"
			width={size}
			height={(size * 76.8) / 88.5}
			className={className}
			aria-label="Kissflow"
			role="img"
		>
			<g>
				<ellipse
					transform="matrix(0.7095 -0.7047 0.7047 0.7095 5.4659 53.8791)"
					fill="#1F80FF"
					cx={68.1}
					cy={20.3}
					rx={24.7}
					ry={14.8}
				/>
				<ellipse
					transform="matrix(0.7045 -0.7097 0.7097 0.7045 -25.623 62.7122)"
					fill="#4AA147"
					cx={62.5}
					cy={62.1}
					rx={11.1}
					ry={17.7}
				/>
				<ellipse
					transform="matrix(0.7047 -0.7095 0.7095 0.7047 -8.3842 20.4538)"
					fill="#CF2C91"
					cx={20.4}
					cy={20.3}
					rx={14.8}
					ry={24.7}
				/>
				<ellipse
					transform="matrix(0.7097 -0.7045 0.7045 0.7097 -36.1927 36.3248)"
					fill="#F58220"
					cx={26}
					cy={62.1}
					rx={17.7}
					ry={11.1}
				/>
			</g>
		</svg>
	);
}
