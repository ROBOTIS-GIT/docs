import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const hxSidebar: SidebarsConfig[string] = [
  {type: 'doc', id: 'systems/hx/introduction', label: 'Introduction'},
  {type: 'doc', id: 'systems/hx/video_gallery', label: 'Video Gallery'},
  {
    type: 'category',
    label: 'Specifications',
    collapsed: false,
    items: [
      {
        type: 'category',
        label: 'Hardware',
        link: {type: 'doc', id: 'systems/hx/specifications/hardware'},
        collapsed: false,
        items: [
          {type: 'doc', id: 'systems/hx/specifications/control_table', label: 'Control Table'},
        ],
      },
      {type: 'doc', id: 'systems/hx/specifications/software', label: 'Software'},
    ],
  },
  {
    type: 'category',
    label: 'Quick Start Guide',
    collapsed: false,
    items: [
      {type: 'doc', id: 'systems/hx/quick_start_guide/setup_guide', label: 'Setup Guide'},
      {type: 'doc', id: 'systems/hx/quick_start_guide/operation_guide', label: 'Operation Guide'},
      {type: 'doc', id: 'systems/hx/quick_start_guide/vr_teleoperation_guide', label: 'VR Teleoperation Guide'},
      {type: 'doc', id: 'systems/hx/quick_start_guide/dxl_wizard_guide', label: 'DXL Wizard Guide'},
      {type: 'doc', id: 'systems/hx/quick_start_guide/zenoh_communication', label: 'Zenoh Communication'},
    ],
  },
  {
    type: 'category',
    label: 'Simulation',
    collapsed: false,
    items: [
      {type: 'doc', id: 'systems/hx/simulation/simulation', label: 'Overview'},
      {type: 'doc', id: 'systems/hx/simulation/gazebo', label: 'Gazebo'},
    ],
  },
  {
    type: 'category',
    label: 'Resources',
    collapsed: false,
    items: [
      {type: 'doc', id: 'systems/hx/resources/open_source', label: 'Open Source'},
      {type: 'doc', id: 'systems/hx/resources/release_notes', label: 'Release Notes'},
    ],
  },
  {
    type: 'category',
    label: 'Support',
    collapsed: false,
    items: [
      {type: 'link', label: 'Discord Server', href: 'https://discord.gg/robotis'},
      {type: 'doc', id: 'systems/hx/support/issues', label: 'Issues'},
      {type: 'doc', id: 'systems/hx/support/faq', label: 'FAQ'},
      {type: 'doc', id: 'systems/hx/support/contact_us', label: 'Contact Us'},
    ],
  },
];

export default hxSidebar;
