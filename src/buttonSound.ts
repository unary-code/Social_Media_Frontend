export class ButtonSound {
    playSound(soundLink: string) {
        const audio = new Audio(soundLink);
        audio.play();
    }
}