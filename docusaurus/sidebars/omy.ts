import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const omySidebar: SidebarsConfig[string] = [
  {
    type: 'category',
    className: 'aiworker-top-category',
    collapsible: false,
    label: 'Overview',
    items: [
      {type: 'doc', id: 'systems/omy/introduction', label: 'Introduction'},
      {
        type: 'category',
        label: 'Hardware Specification',
        link: {type: 'doc', id: 'systems/omy/specifications/hardware'},
        items: [
          {type: 'doc', id: 'systems/omy/specifications/control_table', label: 'Control Table'},
        ],
      },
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
          {type: 'doc', id: 'systems/omy/quick_start_guide/in_depth_guide/external_ros2_communication', label: 'External ROS 2 Communication'},
        ],
      },
    ],
  },
  {
    type: 'category',
    className: 'aiworker-top-category',
    collapsible: false,
    label: 'Imitation Learning',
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
      // MoveIt 2 keeps the robot_control page address.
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
