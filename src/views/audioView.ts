import { slog } from "../slog";

// The view that manages audio.
export class AudioView {
    private anAudioIsPlaying: boolean;
    private idOfAudioPlaying: string|null;
    private eleOfAudioPlaying: HTMLAudioElement|null;

    constructor() {
        this.anAudioIsPlaying = false;
        this.idOfAudioPlaying = null;
        this.eleOfAudioPlaying = null;

        const bodyElement = document.body;
        bodyElement.addEventListener("keypress", (ev) => {
            if (ev.key === "Enter") {
                (document.activeElement as HTMLElement).click();
            }
        });

        // Get the music icon (either a triangle for playing or two lines for paused).
        const playIcon = document.getElementById("audio-play-or-pause-icon");
        if (!(playIcon instanceof HTMLElement)) {
            console.log("playIcon is not a HTMLElement");
            return;
        }

        // Handle clicks on the play icon.
        playIcon.addEventListener("click", (ev) => {
            if (this.eleOfAudioPlaying != null && this.idOfAudioPlaying != null) {
                handleClickOnSongThumbnail(this.eleOfAudioPlaying, this.idOfAudioPlaying);
            }
        });

        // Add ability for user to click on Play/Pause Icon, to resume playing
        // or to stop playing the song.
        const curAudioInfo = document.querySelector("#audio-song-info");
        if (!(curAudioInfo instanceof HTMLElement)) {
            console.log("curAudioInfo is not a HTMLElement");
            return;
        }
        
        let handleClickOnSongThumbnail = (curAudio: HTMLAudioElement, curAudioName: string) => {    
            const audioIsPlaying = curAudio && curAudio.currentTime > 0 && !curAudio.paused && !curAudio.ended && curAudio.readyState > 2;
    
            if (audioIsPlaying) {
                curAudio.pause();
                playIcon.setAttribute("icon", "mdi:play"); 
                this.anAudioIsPlaying = false;
            } else {
                if (this.anAudioIsPlaying) {
                    // Need to stop the audio that is currently playing.
                    if (this.idOfAudioPlaying != null) {
                        if (this.eleOfAudioPlaying != null) {
                            this.eleOfAudioPlaying.pause();
                            this.eleOfAudioPlaying.currentTime = 0;
    
                            curAudio.play();
                            
                            this.idOfAudioPlaying = curAudioName;
                            this.eleOfAudioPlaying = curAudio;
                            curAudioInfo.innerHTML = "Now playing: " + curAudioName;
                        }    
                    }
                } else {
                    this.anAudioIsPlaying = true;
                    curAudio.play();

                    this.idOfAudioPlaying = curAudioName;
                    this.eleOfAudioPlaying = curAudio;
                    playIcon.setAttribute("icon", "material-symbols:pause");
    
                    curAudioInfo.innerHTML = "Now playing: " + curAudioName;
                }
            }
        }

        // Get the audio settings modal.
        const audioSettingsModal = document.getElementById("audio-settings-modal");
        
        // Confirm that the audio Settings button is the expected type.
        if (!(audioSettingsModal instanceof HTMLDialogElement)) {
            console.log(
                "audioSettingsModal is not a modal:",
                audioSettingsModal,
            );
            return;
        }

        // Get the other audio elements.
        const audioSettingsGrid = audioSettingsModal.querySelector("#audio-images-grid");
        const audioThumbnailInput = document.querySelector("#new-audio-thumbnail-input");

        // Confirm that the audio elements are the expected types.
        if (!(audioSettingsGrid instanceof HTMLElement)) {
            return;
        }

        if (!(audioThumbnailInput instanceof HTMLInputElement)) {
            console.log("audioThumbnailInput is not a HTMLInputElement");
        } else {
            const audioFileInput = document.querySelector("#audio-file-input");
            
            if (!(audioFileInput instanceof HTMLInputElement)) {
                console.log("audioFileInput is not a HTMLInputElement");
            } else {
                const newAudioForm = document.querySelector("#new-audio-form");
                if (!(newAudioForm instanceof HTMLFormElement)) {
                    console.log("newAudioForm is not a HTMLFormElement");
                    return;
                } else {
                    // Handle new audio submissions.
                    newAudioForm.addEventListener("submit", (ev) => {
                    ev.preventDefault();
                    if (audioFileInput.files != null && audioThumbnailInput.files != null && audioFileInput.value != "") {
                        console.log("audioFileInput.files is not null");

                        const newSectionRow = document.createElement("section");
                        newSectionRow.classList.add("audio-images-grid-row");
                        
                        const newSectionCell = document.createElement("section");
                        newSectionCell.classList.add("audio-images-grid-cell");

                        const newSongTitle = document.createElement("p");
                        const newSongTitleName = audioFileInput.files[0].name;
                        newSongTitle.innerHTML = newSongTitleName;

                        const newAudioEle = document.createElement("audio");
                        const url = URL.createObjectURL(audioFileInput.files[0]);
                        newAudioEle.src = url;

                        const encodedURL = encodeURIComponent(url);                        
                        newAudioEle.id = encodedURL+"-audio";

                        if (audioThumbnailInput.value != "") {
                            const newAudioThumbnail = document.createElement("img");
                            
                            const urlForThumbnail = URL.createObjectURL(audioThumbnailInput.files[0]);
                            newAudioThumbnail.src = urlForThumbnail;
                            newAudioThumbnail.width = 50;
                            newAudioThumbnail.height = 50;
                            newAudioThumbnail.addEventListener("click", () => { handleClickOnSongThumbnail(newAudioEle, encodedURL+"-audio"); });

                            newSectionCell.appendChild(newAudioThumbnail);
                        } else {
                            const newAudioDefaultThumbnail = document.createElement("iconify-icon");
                            newAudioDefaultThumbnail.setAttribute("icon", "codicon:music");
                            newAudioDefaultThumbnail.addEventListener("click", () => { handleClickOnSongThumbnail(newAudioEle, encodedURL+"-audio"); });
                            newAudioDefaultThumbnail.setAttribute("width", "50");
                            newAudioDefaultThumbnail.setAttribute("height", "50");

                            newSectionCell.appendChild(newAudioDefaultThumbnail);
                        }

                        newAudioEle.addEventListener("ended", () => {
                            playIcon.setAttribute("icon", "mdi:play");
                            curAudioInfo.innerHTML = "Now playing:";
                            this.anAudioIsPlaying = false;
                            this.eleOfAudioPlaying = null;
                            this.idOfAudioPlaying = null;
                        });

                        newSectionCell.appendChild(newSongTitle);
                        newSectionCell.appendChild(newAudioEle);
                        newSectionRow.appendChild(newSectionCell);
                        audioSettingsGrid.appendChild(newSectionRow);
                    }
                });
            }
            } // END of else block for (audioFileInput instanceof HTMLInputElement).
        }

        const audioSettingsButton = document.getElementById("audio-settings-button");
        // Confirm that the audio Settings button is the expected type.
        if (!(audioSettingsButton instanceof HTMLButtonElement)) {
        console.log(
            "audioSettingsButton is not a button:",
            audioSettingsButton,
        );
        return;
        }
        
        audioSettingsButton.addEventListener("click", async () => {
        slog.info("audioSettingsButtonListener: beginning");
        audioSettingsModal.showModal();
        });

        const IMAGE_IDS = ["Thunderstorm", "Birds", "Purple_Dream"];
        for (let i=0; i<IMAGE_IDS.length; i++) {
            const curImage = audioSettingsGrid.querySelector("#" + IMAGE_IDS[i]);
            if (!(curImage instanceof HTMLImageElement)) {
                console.log("Element with id: #" + IMAGE_IDS[i] + " is not a HTMLImageElement.");
                continue;
            }

            const curAudio = audioSettingsGrid.querySelector("#" + IMAGE_IDS[i] + "-audio");
            if (!(curAudio instanceof HTMLAudioElement)) {
                console.log("Element with id: #" + IMAGE_IDS[i] + "-audio is not a HTMLAudioElement.");
                continue;
            }

            curImage.addEventListener("click", () => { handleClickOnSongThumbnail(curAudio, IMAGE_IDS[i]+"-audio"); });

            curAudio.addEventListener("ended", () => {
                playIcon.setAttribute("icon", "mdi:play");
                curAudioInfo.innerHTML = "Now playing: ";
            });
        }

        const audioCloseButton = audioSettingsModal.querySelector("#audio-close-button");
        if (!(audioCloseButton instanceof HTMLButtonElement)) {
            console.log(
                "audioCloseButton is not a image:",
                audioCloseButton,
            );
            return;
        }

        audioCloseButton.addEventListener("click", () => {
            audioSettingsModal.close();
        });

        audioCloseButton.addEventListener("ended", () => {
        audioSettingsModal.close();
        });
    }
}