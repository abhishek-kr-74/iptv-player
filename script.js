const player = videojs("videoPlayer");

const channelContainer =
    document.getElementById("channels");

const loading =
    document.getElementById("loading");

const count =
    document.getElementById("count");

const PLAYLISTS = {

    india:
        "https://iptv-org.github.io/iptv/countries/in.m3u",

    usa:
        "https://iptv-org.github.io/iptv/countries/us.m3u",

    uk:
        "https://iptv-org.github.io/iptv/countries/gb.m3u",

    hindi:
        "https://iptv-org.github.io/iptv/languages/hin.m3u",

    all:
        "https://iptv-org.github.io/iptv/index.m3u"

};

let allChannels = [];

let favorites =
    JSON.parse(
        localStorage.getItem("favorites") || "[]"
    );

function loadPlaylist(type) {

    loading.style.display = "block";

    channelContainer.innerHTML = "";

    fetch(PLAYLISTS[type])
        .then(r => r.text())
        .then(data => parseM3U(data))
        .catch(err => {
            loading.innerHTML =
                "❌ Failed to load playlist";
            console.error(err);
        });

}

function parseM3U(data) {

    allChannels = [];

    const lines = data.split("\n");

    let name = "";
    let logo = "";

    for (let i = 0; i < lines.length; i++) {

        const line = lines[i].trim();

        if (line.startsWith("#EXTINF")) {

            const logoMatch =
                line.match(/tvg-logo="([^"]+)"/);

            logo =
                logoMatch ?
                    logoMatch[1] :
                    "";

            name =
                line.split(",").pop() ||
                "Unknown";

        }
        else if (line.startsWith("http")) {

            allChannels.push({
                name,
                logo,
                url: line
            });

        }
    }

    renderChannels(allChannels);

    loading.style.display = "none";

    count.innerText =
        `Channels: ${allChannels.length}`;

}

function renderChannels(list) {

    channelContainer.innerHTML = "";

    list.forEach(channel => {

        const div =
            document.createElement("div");

        div.className = "channel";

        const star =
            favorites.includes(channel.name)
                ? "⭐"
                : "☆";

        div.innerHTML = `

<img
class="logo"
src="${channel.logo}"
onerror="this.src='https://via.placeholder.com/40'"
>

<div class="channel-name">
${channel.name}
</div>

<div class="favorite">
${star}
</div>

`;

        div.onclick = () => {
            playStream(channel.url);
        };

        div.querySelector(".favorite")
            .onclick = (e) => {

                e.stopPropagation();

                toggleFavorite(channel.name);

            };

        channelContainer.appendChild(div);

    });

}

function toggleFavorite(name) {

    if (favorites.includes(name)) {

        favorites =
            favorites.filter(
                x => x !== name
            );

    }
    else {

        favorites.push(name);

    }

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    renderChannels(allChannels);

}

function playStream(url) {

    player.src({
        src: url,
        type: "application/x-mpegURL"
    });

    player.play()
        .catch(err => console.log(err));

}

document
    .getElementById("searchBox")
    .addEventListener("input", e => {

        const search =
            e.target.value.toLowerCase();

        const filtered =
            allChannels.filter(ch =>
                ch.name
                    .toLowerCase()
                    .includes(search)
            );

        renderChannels(filtered);

    });

player.on("error", () => {

    alert(
        "Channel unavailable or blocked."
    );

});

loadPlaylist("india");
