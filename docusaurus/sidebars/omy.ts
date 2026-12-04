import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

/*
 * The OMY menu follows the AI Worker menu: the same group names, the same group look (aiworker-top-category) and,
 * where OMY has the same kind of page, the same row names.
 * The old Setup Guide, Zenoh Communication, Operation Guide and Cyclo Manager pages were split into the pages below.
 * Their old addresses lead to the new places (src/data/docRedirects.json).
 */
const omySidebar: SidebarsConfig[string] = [
  {
    type: 'category',
    className: 'aiworker-top-category',
    collapsible: false,
    label: 'Overview',
    items: [
      {type: 'doc', id: 'systems/omy/introduction', label: 'Introduction'},
      {
        // The Control Table is the register map of the Base Unit and End Unit boards on the Hardware Specification
        // page, so it sits under that page (as in the HX5-D20 menu).
        type: 'category',
        label: 'Hardware Specification',
        link: {type: 'doc', id: 'systems/omy/specifications/hardware'},
        items: [
          {type: 'doc', id: 'systems/omy/specifications/control_table', label: 'Control Table'},
        ],
      },
      // Zenoh is explained in the last part of this page, Middleware.
      {type: 'doc', id: 'systems/omy/specifications/software', label: 'Software Architecture'},
      {type: 'doc', id: 'systems/omy/video_gallery', label: 'Video Gallery'},
    ],
  },
  {
    type: 'category',
    className: 'aiworker-top-category',
    collapsible: false,
    label: 'Quick Start Guide',
    items: [
      {type: 'doc', id: 'systems/omy/quick_start_guide/setup_hardware', label: 'Hardware Setup'},
      // One-time setup in the order of the old Setup Guide, as in OMX: the robot PC (network, SSH, robot container,
      // ROS 2 Domain ID, Cyclo Manager install) and the user PC (container for the camera node).
      {type: 'doc', id: 'systems/omy/quick_start_guide/setup_software', label: 'Software Setup'},
      {type: 'doc', id: 'systems/omy/quick_start_guide/bringup', label: 'Bringup'},
      {type: 'doc', id: 'systems/omy/quick_start_guide/operation_guide/teleoperation', label: 'Teleoperation'},
      {
        type: 'category',
        label: 'In-depth Guide',
        link: {type: 'doc', id: 'systems/omy/quick_start_guide/in_depth_guide'},
        items: [
          {type: 'doc', id: 'systems/omy/quick_start_guide/in_depth_guide/container_management', label: 'Container Management'},
          {type: 'doc', id: 'systems/omy/quick_start_guide/in_depth_guide/software_update', label: 'Software Update'},
          {type: 'doc', id: 'systems/omy/support/os_update', label: 'OS Update'},
          {type: 'doc', id: 'systems/omy/quick_start_guide/in_depth_guide/pack_position', label: 'Set Pack Position'},
          {type: 'doc', id: 'systems/omy/quick_start_guide/in_depth_guide/rmw_domain_settings', label: 'RMW & ROS Domain ID'},
        ],
      },
    ],
  },
  {
    type: 'category',
    className: 'aiworker-top-category',
    collapsible: false,
    label: 'Imitation Learning',
    // As in the OMX menu: a first try of ACT with Cyclo Intelligence, one page per step. Each page points to its page
    // under Cyclo Intelligence in the Cyclo manual for every option. The old Overview, Cyclo Intelligence and Data
    // Tools pages and the Physical AI Tools (Legacy) pages are gone; their addresses lead to the new pages or to the
    // Cyclo manual (src/data/docRedirects.json).
    items: [
      {type: 'doc', id: 'systems/omy/imitation_learning/setup', label: 'Setup'},
      {type: 'doc', id: 'systems/omy/imitation_learning/data_recording', label: 'Recording'},
      {type: 'doc', id: 'systems/omy/imitation_learning/model_training', label: 'Training'},
      {type: 'doc', id: 'systems/omy/imitation_learning/model_inference', label: 'Inference'},
    ],
  },
  {
    type: 'category',
    className: 'aiworker-top-category',
    collapsible: false,
    label: 'Simulation',
    items: [
      {type: 'doc', id: 'systems/omy/simulation/simulation', label: 'Overview', key: 'simulation-overview'},
      {type: 'doc', id: 'systems/omy/simulation/gazebo', label: 'Gazebo'},
      {type: 'doc', id: 'systems/omy/simulation/isaac_sim_lab', label: 'Isaac Sim/Lab'},
    ],
  },
  {
    type: 'category',
    className: 'aiworker-top-category',
    collapsible: false,
    label: 'Advanced Features',
    items: [
      // No Overview page, as in the AI Worker and OMX menus. The old Overview address leads to Cyclo Control, the only
      // feature that page described (src/data/docRedirects.json).
      // The bringup, MoveIt 2, the GUI and keyboard teleop. The page keeps its robot_control address; its title is
      // MoveIt 2, as in OMX.
      {type: 'doc', id: 'systems/omy/quick_start_guide/operation_guide/robot_control', label: 'MoveIt 2'},
      {type: 'doc', id: 'systems/omy/advanced_features/cyclo_control', label: 'Cyclo Control'},
    ],
  },
  {
    type: 'category',
    className: 'aiworker-top-category',
    collapsible: false,
    label: 'Support',
    items: [
      // The Multi-turn error, Manual Packing Procedure and FAQ pages are cards on the Troubleshooting page, as in the
      // AI Worker and OMX menus.
      {type: 'doc', id: 'systems/omy/support/troubleshooting', label: 'Troubleshooting'},
      {type: 'doc', id: 'systems/omy/resources/release_notes', label: 'Release Notes'},
      {type: 'doc', id: 'systems/omy/resources/open_source', label: 'Open Source'},
      {type: 'link', label: 'Discord Server', href: 'https://discord.gg/robotis'},
      {type: 'doc', id: 'systems/omy/support/issues', label: 'Issue'},
      {type: 'doc', id: 'systems/omy/support/contact_us', label: 'Contact Us'},
    ],
  },
];

export default omySidebar;
