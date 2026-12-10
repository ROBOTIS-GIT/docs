import React, {useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import './RecordPageAreas.css';

type Area = {
  id: string;
  name: string;
  checkFirst?: boolean;
  description: string;
  // Percentages of the full SG2 screenshot, in left/top/width/height order.
  bounds: [number, number, number, number];
};

const areas: Area[] = [
  {
    id: 'cameras',
    name: 'Cameras',
    checkFirst: true,
    description:
      'Check the live views before recording. Titles show camera keys; hover over a title in the workspace for its ROS topic. Rotate, resize, reorder, hide or restore tiles without changing the recorded streams or image proportions.',
    bounds: [6.9, 12.3, 72.7, 58.9],
  },
  {
    id: 'recorder',
    name: 'Rosbag Recorder',
    description:
      'In the Record tab, enter the task information and optional subtasks. Use Record, Save and Discard here. The screenshot shows Ready, before a task has been entered.',
    bounds: [80.2, 11, 19.7, 58],
  },
  {
    id: 'topics',
    name: 'Topic Monitor',
    checkFirst: true,
    description:
      'Check each configured key, its Observation or Action role, its status and measured Hz. Hover over a key for the ROS topic. Closing this monitor does not stop recording.',
    bounds: [43.5, 72.3, 36.1, 26.6],
  },
  {
    id: 'viewer',
    name: 'Robot Viewer',
    description: 'Select State to check the measured pose or Action to inspect predicted motion. Drag the divider to resize the viewer, or close it and reopen it from the Cameras header.',
    bounds: [6.9, 72.3, 36, 26.6],
  },
];

export default function RecordPageAreas(): React.JSX.Element {
  const [activeId, setActiveId] = useState(areas[0].id);
  const active = areas.find((a) => a.id === activeId) ?? areas[0];
  const image = useBaseUrl('/img/systems/_partials/cyclo_intelligence/operate_record.png');
  const [left, top, width, height] = active.bounds;

  return (
    <div className="rpa">
      <div className="rpa-tabs" role="tablist" aria-label="Record & Inference workspace areas">
        {areas.map((area, index) => (
          <button
            key={area.id}
            type="button"
            role="tab"
            id={`rpa-tab-${area.id}`}
            aria-selected={area.id === activeId}
            aria-controls="rpa-panel"
            tabIndex={area.id === activeId ? 0 : -1}
            onKeyDown={(event) => {
              const target = {
                ArrowLeft: (index + areas.length - 1) % areas.length,
                ArrowRight: (index + 1) % areas.length,
                Home: 0,
                End: areas.length - 1,
              }[event.key];
              if (target === undefined) return;
              event.preventDefault();
              setActiveId(areas[target].id);
              document.getElementById(`rpa-tab-${areas[target].id}`)?.focus();
            }}
            className={`rpa-tab${area.id === activeId ? ' rpa-tab--active' : ''}`}
            onClick={() => setActiveId(area.id)}
          >
            <span className="rpa-name">{area.name}</span>
            {area.checkFirst && <span className="rpa-badge">check before recording</span>}
          </button>
        ))}
      </div>

      <div
        id="rpa-panel"
        role="tabpanel"
        aria-labelledby={`rpa-tab-${active.id}`}
        className="rpa-panel"
      >
        <p className="rpa-desc">{active.description}</p>
        <a href={image} target="_blank" rel="noopener noreferrer" className="rpa-figure">
          <img src={image} width={1920} height={1080} alt={`AI Worker SG2 Record & Inference workspace with ${active.name} highlighted. Open full screenshot.`} />
          <span aria-hidden="true" className="rpa-highlight" style={{left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`}} />
        </a>
      </div>
    </div>
  );
}
