const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const accent = getComputedStyle(document.body).getPropertyValue("--accent").trim();
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

let turn = 0;
let tilt = 0.18;

// Build a trophy from horizontal rings. Each ring has a radius and height.
const profile = [
    [0, 142], [70, 142], [70, 126], [56, 114], [54, 92],
    [28, 86], [12, 72], [12, 40], [34, 32], [69, -6],
    [91, -59], [99, -113], [104, -118], [104, -130],
    [94, -130], [85, -65], [58, -16], [0, 15]
];

function point(radius, y, angle) {
    const x = radius * Math.cos(angle);
    const z = radius * Math.sin(angle);
    const depth = z * Math.cos(tilt) - y * Math.sin(tilt);
    const scale = 2.13 * 850 / (850 - depth);

    return [
        400 + x * scale,
        400 + (y * Math.cos(tilt) + z * Math.sin(tilt)) * scale,
        depth
    ];
}

function draw(time) {
    ctx.clearRect(0, 0, 800, 800);

    const spin = turn + time * 0.00024;
    const faces = [];
    const step = Math.PI / 8;

    // Draw the two curved handles behind the bowl.
    ctx.lineWidth = 32;
    ctx.strokeStyle = accent;

    for (const side of [-1, 1]) {
        const reach = side * (310 + 18 * Math.sin(spin));

        ctx.beginPath();
        ctx.moveTo(400 + side * 182, 195);
        ctx.bezierCurveTo(400 + reach, 120, 400 + reach, 365, 400 + side * 120, 396);
        ctx.stroke();
    }

    for (let i = 1; i < profile.length; i++) {
        for (let j = 0; j < 16; j++) {
            const a = spin + step * j;

            const vertices = [
                point(...profile[i - 1], a),
                point(...profile[i - 1], a + step),
                point(...profile[i], a + step),
                point(...profile[i], a)
            ];

            const depth = vertices.reduce((sum, v) => sum + v[2], 0) / 4;
            const light = Math.cos(a + step / 2 - 2.15);
            const shine = Math.pow(Math.abs(light), 16);
            const shade = i >= 15 ? 0.14 : 0.23 + 0.36 * Math.max(light, 0) + shine * 0.6;

            faces.push({ vertices, depth, shade, rim: [2, 6, 12, 14].includes(i) });
        }
    }

    faces.sort((a, b) => a.depth - b.depth);

    for (const face of faces) {
        ctx.beginPath();

        for (const [x, y] of face.vertices) {
            ctx.lineTo(x, y);
        }

        ctx.closePath();
        ctx.fillStyle = face.rim ? "#f8fff0" : accent;
        ctx.fill();
        ctx.fillStyle = "rgba(6, 10, 18," + Math.max(0, 1 - face.shade) + ")";
        ctx.fill();
        ctx.strokeStyle = "#08112130";
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    if (!reduced) {
        requestAnimationFrame(draw);
    }
}

draw(0);

if (!reduced) {
    canvas.addEventListener("pointermove", event => {
        turn = event.offsetX / canvas.clientWidth;
        tilt = 0.1 + event.offsetY / canvas.clientHeight * 0.22;
    });

    for (const card of document.querySelectorAll(".card")) {
        card.addEventListener("pointermove", event => {
            if (event.pointerType !== "mouse") return;

            const box = card.getBoundingClientRect();
            const x = (event.clientX - box.left) / box.width;
            const y = (event.clientY - box.top) / box.height;

            card.style.setProperty("--x", x * 100 + "%");
            card.style.setProperty("--y", y * 100 + "%");
            card.style.transform = "perspective(1300px) rotateX(" + (0.5 - y) * 8 +
                "deg) rotateY(" + (x - 0.5) * 6 + "deg) translateZ(12px)";
        });

        card.addEventListener("pointerleave", () => {
            card.removeAttribute("data-active");
            card.style.transform = "";
            card.style.removeProperty("--x");
            card.style.removeProperty("--y");
        });
    }
}
