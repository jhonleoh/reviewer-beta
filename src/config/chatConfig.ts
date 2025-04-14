/**
 * Configuration for the chat box component
 */

const chatConfig = {
  /**
   * Whether the chat box is enabled
   * Set to false to completely disable the chat box functionality
   */
  enabled: false,

  /**
   * The Minnit chat room ID
   */
  chatRoomId: '907761470868372',

  /**
   * The Minnit chat room name
   */
  chatRoomName: 'Main',

  /**
   * Additional chat settings
   */
  settings: {
    // Default position for the chat button (bottom-right corner)
    buttonPosition: 'bottom-right',

    // Whether to show the chat attribution
    showAttribution: true,

    // Whether to block specific elements in the chat
    blockSpecificElements: true
  }
};

export default chatConfig;
