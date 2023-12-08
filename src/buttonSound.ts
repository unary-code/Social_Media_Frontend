// Class that represents a button sound player.
export class ButtonSound {
  /**
   * Plays a sound using the provided sound link.
   * 
   * @param soundLink   the link to the sound file
   */
  playSound(soundLink: string) {
    const audio = new Audio(soundLink);
    audio.play();
  }
}