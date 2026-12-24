// The EO mark, traced from the EmpireOne LinkedIn logo. Shared by the SVG logo and the 3D glass logo.
export const MARK = { width: 527, height: 255 };
export const E_SHAPE = [[50, 0], [283, 0], [229, 57], [60, 57], [60, 198], [235, 198], [287, 255], [0, 255], [0, 48]];
export const BAR_SHAPE = [[63, 97], [231, 97], [191, 154], [33, 154]];
export const O_SHAPE = [[305, 0], [465, 0], [527, 57], [527, 195], [465, 255], [305, 255], [248, 195], [248, 57]];
export const O_HOLE = [[335, 57], [303, 88], [303, 168], [335, 198], [438, 198], [468, 168], [468, 88], [438, 57]];

export const toPath = (points) => `M${points.map((p) => p.join(' ')).join('L')}Z`;
