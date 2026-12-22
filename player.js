// Lecteur audio commun à toutes les pages de listes.
// Chaque chanson = un <li class="piste"> avec un bouton .play, une barre .barre et un <audio>.

document.querySelectorAll(".piste").forEach(piste => {
	const audio = piste.querySelector("audio");
	const bouton = piste.querySelector(".play");
	const barre = piste.querySelector(".barre");
	const titre = piste.querySelector(".titre").textContent.trim();
	const artiste = piste.querySelector(".artiste");
	const nom = artiste ? titre + ", " + artiste.textContent.trim() : titre;

	// Texte lu par les lecteurs d'écran : "Lecture : titre, artiste" / "Pause : ..."
	const etiquette = enLecture =>
		bouton.setAttribute("aria-label", (enLecture ? "Pause : " : "Lecture : ") + nom);
	etiquette(false);

	// Clic sur play : on coupe les autres chansons, puis on lance celle-ci
	bouton.addEventListener("click", () => {
		if (audio.paused) {
			document.querySelectorAll("audio").forEach(autre => {
				if (autre !== audio) autre.pause();
			});
			audio.play().catch(() => piste.classList.add("manquant"));
		} else {
			audio.pause();
		}
	});

	audio.addEventListener("play", () => {
		piste.classList.add("joue");
		etiquette(true);
	});

	audio.addEventListener("pause", () => {
		piste.classList.remove("joue");
		etiquette(false);
	});

	audio.addEventListener("playing", () => piste.classList.remove("manquant"));
	audio.addEventListener("error", () => piste.classList.add("manquant"));

	audio.addEventListener("ended", () => {
		audio.currentTime = 0;
		barre.style.setProperty("--p", "0%");
	});

	audio.addEventListener("timeupdate", () => {
		if (audio.duration) {
			barre.style.setProperty("--p", (audio.currentTime / audio.duration * 100) + "%");
		}
	});

	// Clic sur la barre : on avance ou recule dans la chanson
	barre.addEventListener("click", e => {
		if (!audio.duration) return;
		const zone = barre.getBoundingClientRect();
		audio.currentTime = ((e.clientX - zone.left) / zone.width) * audio.duration;
	});
});
