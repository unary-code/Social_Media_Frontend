import { slog } from "../slog";
// import {Purple_Dream} from "../audio_thumbnails/Purple_Dream.jpeg"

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
            console.log("bodyElement keypress RUN");
            var keycode = (ev.keyCode ? ev.keyCode : ev.which);
            if (keycode == 13) {
                console.log("keycode is 13");
                console.log("(document.activeElement as HTMLElement)=", (document.activeElement as HTMLElement));
                (document.activeElement as HTMLElement).click();
            }
        });

         // Get the icon that is a Triangle (music is playing)
        // or a Pause icon (music is paused).
        const playIcon = document.getElementById("audio-play-or-pause-icon");
        if (!(playIcon instanceof HTMLElement)) {
            console.log("playIcon is not a HTMLElement");
            return;
        }

        playIcon.addEventListener("click", (ev) => {
            // const audioEleThatIsPlaying = document.querySelector("#" + this.idOfAudioPlaying);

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
        

        //
        let handleClickOnSongThumbnail = (curAudio: HTMLAudioElement, curAudioName: string) => {
        
            console.log("Hi");
    
            const audioIsPlaying = curAudio && curAudio.currentTime > 0 && !curAudio.paused && !curAudio.ended && curAudio.readyState > 2;
            console.log("audioIsPlaying=", audioIsPlaying);
            console.log("this.anAudioIsPlaying=", this.anAudioIsPlaying);
    
            console.log("curAudio id=", curAudio.id);
            console.log("curAudioName=", curAudioName);
    
            if (audioIsPlaying) {
                curAudio.pause();
                playIcon.setAttribute("icon", "material-symbols:pause"); 
                this.anAudioIsPlaying = false;
                
    
            } else {
    
                if (this.anAudioIsPlaying) {
                    // Need to stop the audio that is currently playing.
    
    
                    if (this.idOfAudioPlaying != null) {
                        // const audioThatIsPlaying = document.querySelector("#" + this.idOfAudioPlaying);
                        // if (!(audioThatIsPlaying instanceof HTMLAudioElement)) {
                            // console.log("Element with id: #" + this.idOfAudioPlaying + "is not a HTMLAudioElement.");
                        // } else {
                            // An audio *was* playing before the user clicked,
                            // and a different audio *is* still playing after the user clicked,
                            // so therefore we should not change the 'this.anAudioIsPlaying'
                            // property.
                        
                        if (this.eleOfAudioPlaying != null) {
                            this.eleOfAudioPlaying.pause();
                            this.eleOfAudioPlaying.currentTime = 0;
    
                            curAudio.play();
                            
                            //  + "-audio"
                            console.log("curAudioName=", curAudioName);
                            this.idOfAudioPlaying = curAudioName;
                            this.eleOfAudioPlaying = curAudio;
                            curAudioInfo.innerHTML = "Now playing:" + curAudioName;
    
                        }
                        // }
    
                    }
    
                } else {
                    this.anAudioIsPlaying = true;
                    curAudio.play();

                    // + "-audio"
                    console.log("curAudioName=", curAudioName);
                    this.idOfAudioPlaying = curAudioName;
                    this.eleOfAudioPlaying = curAudio;
                    playIcon.setAttribute("icon", "mdi:play");
    
                    curAudioInfo.innerHTML = "Now playing:" + curAudioName;
                }
            }
    
        
        }
    
        //

        const audioSettingsModal = document.getElementById("audio-settings-modal");
        // Confirm that the audio Settings button is the expected type.
        if (!(audioSettingsModal instanceof HTMLDialogElement)) {
            console.log(
                "audioSettingsModal is not a modal:",
                audioSettingsModal,
            );
            return;
        }

        const audioSettingsGrid = audioSettingsModal.querySelector("#audio-images-grid");
        if (!(audioSettingsGrid instanceof HTMLElement)) {
            return;
        }


        console.log("IN audioView constructor");

        const audioThumbnailInput = document.querySelector("#new-audio-thumbnail-input");
        if (!(audioThumbnailInput instanceof HTMLInputElement)) {
            console.log("audioThumbnailInput is not a HTMLInputElement");
        } else {

        // audio-file-input
        const audioFileInput = document.querySelector("#audio-file-input");
        if (!(audioFileInput instanceof HTMLInputElement)) {
            console.log("audioFileInput is not a HTMLInputElement");
        } else {

            const newAudioForm = document.querySelector("#new-audio-form");
            if (!(newAudioForm instanceof HTMLFormElement)) {
                console.log("newAudioForm is not a HTMLFormElement");
            } else {
                console.log("Adds a submit listener to the form");

                newAudioForm.addEventListener("submit", (ev) => {
                    // Changed function (ev) to (ev) =>
                    ev.preventDefault();
                    console.log("RUN newAudioForm submit");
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
                        // newAudioEle.setAttribute("controls", "");
                        newAudioEle.src = url;
                        console.log("encodeURI of url is=", encodeURI(url));

                        const encodedURL = encodeURIComponent(url);

                        console.log("encodeURIComponent of url is=", encodeURIComponent(url));
                        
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
                            playIcon.setAttribute("icon", "material-symbols:pause");
                            curAudioInfo.innerHTML = "Now playing:";
                            this.anAudioIsPlaying = false;
                            this.eleOfAudioPlaying = null;
                            this.idOfAudioPlaying = null;
                        });


                        newSectionCell.appendChild(newSongTitle);
                        newSectionCell.appendChild(newAudioEle);

                        newSectionRow.appendChild(newSectionCell);

                        audioSettingsGrid.appendChild(newSectionRow);

                        // const url = URL.createObjectURL(this.files[0]);
                        // document.getElementById('track').setAttribute('src', url);
                    }
                });
            }

            } // END of else block for (audioFileInput instanceof HTMLInputElement).
 
            /*
            audioFileInput.addEventListener("change", function (ev) {
                if (this.files != null) {
                    const url = URL.createObjectURL(this.files[0]);
                    document.getElementById('track').setAttribute('src', url);   
                }
            });
            */
          
        }

        /*
for (var i = 0; i < e.originalEvent.srcElement.files.length; i++) {

        var file = e.originalEvent.srcElement.files[i];

        var img = document.createElement("img");
        var reader = new FileReader();
        reader.onloadend = function() {
             img.src = reader.result;
        }
        reader.readAsDataURL(file);
        $("input").after(img);
    }
        */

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

            // curAudio
            curAudio.addEventListener("ended", () => {
                playIcon.setAttribute("icon", "material-symbols:pause");
                curAudioInfo.innerHTML = "Now playing:";
            });
        }


        /*
        const AUDIO_THUMBNAILS_URLS = ["~/audio_thumbnails/Thunderstorm.webp", "./audio_thumbnails/Purple_Dream.jpeg"];
        const AUDIO_URLS = ["../src/audios/STORM_Rain.mp3" , "../src/audios/Ghostrifter-Official-Purple-Dream.mp3"]
        const NUM_ROWS_IN_AUDIO_MODAL = 2;
        const NUM_COLS_IN_AUDIO_MODAL = 1;

        const audioSettingsGrid = audioSettingsModal.querySelector("#audio-images-grid");
        if (!(audioSettingsGrid instanceof HTMLElement)) {
            return;
        }

        for (let i=0; i<NUM_ROWS_IN_AUDIO_MODAL; i++) {
            const audioSettingsGridRow = document.createElement("section");
            audioSettingsGridRow.classList.add("audio-images-grid-row");
            for (let j=0; j<NUM_COLS_IN_AUDIO_MODAL; j++) {
                const ind_of_audio_thumbnail = i*NUM_COLS_IN_AUDIO_MODAL + j;
                const audioSettingsGridCell = document.createElement("section");
                audioSettingsGridCell.classList.add("audio-images-grid-cell");

                // const audioSettingsGridCellImg = document.createElement("img");
                const audioSettingsGridCellImg = new Image();
                audioSettingsGridCellImg.src = AUDIO_THUMBNAILS_URLS[ind_of_audio_thumbnail];
                // audioSettingsGridCellImg.src = "./audio Purple_Dream.jpeg"
                // audioSettingsGridCellImg.setAttribute("src", AUDIO_THUMBNAILS_URLS[ind_of_audio_thumbnail]);

                audioSettingsGridCell.appendChild(audioSettingsGridCellImg);

                audioSettingsGridRow.appendChild(audioSettingsGridCell);
            }

            audioSettingsGrid.appendChild(audioSettingsGridRow);
        }
        */


        /*
        const thunderstormImage = audioSettingsModal.querySelector("#Thunderstorm");
        if (!(thunderstormImage instanceof HTMLImageElement)) {
        console.log(
            "thunderstormImage is not a image:",
            thunderstormImage,
        );
        return;
        }

        thunderstormImage.onclick = () => {console.log("CLICK"); var audio = new Audio("https://bigsoundbank.com/UPLOAD/mp3/0740.mp3");
        audio.play();};
        */

        const audioCloseButton = audioSettingsModal.querySelector("#audio-close-button");
        if (!(audioCloseButton instanceof HTMLButtonElement)) {
            console.log(
                "audioCloseButton is not a image:",
                audioCloseButton,
            );
            return;
        }

        console.log("BEFORE I ADDED CLICK LISTENER TO audioCloseButton");
        audioCloseButton.addEventListener("click", () => {
            audioSettingsModal.close();
        });


        audioCloseButton.addEventListener("ended", () => {
        audioSettingsModal.close();
        });


    }
}