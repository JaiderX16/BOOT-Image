// Kit Memoria Spot UI. Copia la carpeta entera a src/components/ui/ y construye SOLO con estas piezas.
export * from './tokens.js';
export { Button } from './Button.jsx';
export { Input, Textarea } from './Field.jsx';
export { Panel, Card, Well, Row, SectionLabel, Empty } from './Surfaces.jsx';
export { Avatar } from './Avatar.jsx';
export { Dialog, Sheet, MediaViewer, Toast, XIcon } from './Overlays.jsx';
export { AppShell, Sidebar, Dock, Segmented, Badge, IconButton } from './Navigation.jsx';
// Para modales propios: misma apertura desde el núcleo de 48px y mismo foco/cierre al tocar fuera que Dialog y Sheet.
export { useModalMotion } from './useModalMotion.js';
export { useDialogFocus } from './useDialogFocus.js';
