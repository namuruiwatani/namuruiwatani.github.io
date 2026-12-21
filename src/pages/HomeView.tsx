import React from 'react';
import type { RouteId, ProjectEntry } from '../data/universeData';
interface HomeViewProps { onNavigate: (route: RouteId) => void; onSelectProject: (project: ProjectEntry) => void }
export const HomeView: React.FC<HomeViewProps> = ({onNavigate}) => <section><h1>Namuru Iwatani</h1><p>Software Developer</p><button onClick={() => onNavigate('works')}>Selected Works</button></section>;
