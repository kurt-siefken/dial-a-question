(() => {

    const conversationalGames = [
        ["Dial a Question", "../dial/index.html"],
        ["Would You Rather...?", "../rather/index.html"],
        ["Weird Superlatives", "../superlatives/index.html"],
        ["Scenes From a Hat", "../hat/index.html"],
        ["Beat the Ding!", "../ding/index.html"]
    ];

    const labGames = [
        ["Which Happened First?", "../first/index.html"],
        ["Rank Five", "../rank/index.html"],
        ["On a Scale of 1 to 10...", "../scale/index.html"],
    ];


    // Generate game links

    function createLinks(games) {

        return games.map(([name, url]) => {

            const current = window.location.pathname
                .replace(/index\.html$/, "")
                .replace(/\/$/, "") === url.replace(/\/$/, "");

            return `
                <a href="${url}"
                   ${current ? 'class="current-game" aria-current="page"' : ''}>
                    ${name}
                </a>
            `;

        }).join("");

    }


    // Create the navigation HTML

    const navigation = document.createElement("nav");

    navigation.id = "site-navigation";
    navigation.setAttribute("aria-label", "Game navigation");

    navigation.innerHTML = `

        <button id="nav-toggle"
                aria-label="Toggle navigation"
                aria-expanded="false"
                aria-controls="nav-menu">

            <span></span>
            <span></span>
            <span></span>

        </button>

        <div id="nav-menu" hidden>

            <a href="../index.html" class="nav-home">
                &#8962; All Games
            </a>

            <hr>

            <div class="nav-heading">
                Conversational Games
            </div>

            ${createLinks(conversationalGames)}

            <hr>

            <div class="nav-heading">
                The Game Lab
            </div>

            ${createLinks(labGames)}

        </div>

    `;


    // Insert navigation into the page

    document.body.prepend(navigation);


    // Menu functionality

    const toggle = document.getElementById("nav-toggle");
    const menu = document.getElementById("nav-menu");

    function setMenu(open) {
        menu.hidden = !open;
        toggle.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", String(open));
    }

    toggle.addEventListener("click", () => {
        setMenu(menu.hidden);
    });


    // Close when clicking outside the menu

    document.addEventListener("click", (event) => {
        if (!navigation.contains(event.target)) {
            setMenu(false);
        }
    });


    // Close when pressing Escape

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !menu.hidden) {
            setMenu(false);
            toggle.focus();
        }
    });

})();