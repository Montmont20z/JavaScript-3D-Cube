const BACKGROUND = "#404040"
const FOREGROUND = "#FF5050"
canvas.width = 800;
canvas.height = 800

const ctx = canvas.getContext("2d");

function clear(){
    ctx.fillStyle=BACKGROUND
    ctx.fillRect(0,0,canvas.width,canvas.height);
}
clear()

let vertices = [
    {x:0.5,y:0.5,z:0.5},
    {x:-0.5,y:0.5,z:0.5},
    {x:-0.5,y:-0.5,z:0.5},
    {x: 0.5,y:-0.5,z:0.5},

    {x:0.5,y:0.5,z:-0.5},
    {x:-0.5,y:0.5,z:-0.5},
    {x:-0.5,y:-0.5,z:-0.5},
    {x: 0.5,y:-0.5,z:-0.5},
]

let verticeIndexes = [
	[0,1,2,3], // front face 
	[4,5,6,7], // back face 
	[0,1,5,4], // top face 
	[2,3,7,6], // bottom face 
	[0,3,7,4], // right face 
	[1,2,6,5], // left face
]

function drawLine(p1, p2){
    ctx.strokeStyle = FOREGROUND;
    // ctx.lineWidth = 5.0
    ctx.beginPath();
    ctx.moveTo(p1.x,p1.y);
    ctx.lineTo(p2.x,p2.y);
    ctx.stroke();
}

// NDC (-1..1) -> canvas pixels
function normalizeCoordinate(point){
    // translate from -1 .. 1 => 0..2 => 0..w/h
    return {
        x: (point.x + 1) / 2 * canvas.width,
        y: (1 - (point.y + 1) / 2) * canvas.height,
    }
}

function perspectiveProject({x,y,z}){
    const eps = 1e-6;
    if (z <= eps){
        return {
            x: x/eps,
            y: y/eps,
        };
    }
    return {
        x: x/z,
        y: y/z,
    }
}

function rotateY({x,y,z}, angle){
    return {
        x: x * Math.cos(angle) + z * Math.sin(angle),
        y,
        z: x * -Math.sin(angle) + z * Math.cos(angle),
    }
}

function translateZ({x,y,z}, dz){
    return {x,y,z: z+dz};
}

const FPS = 60
const dt = 1/FPS;
let angle = 0;

function frame(){
    angle += Math.PI * 0.5 * dt;
    clear();

    for (const face of verticeIndexes){
        for (let i = 0; i < face.length; ++i){
            const point1 = vertices[face[i]];
            const point2 = vertices[face[(i+1) % face.length] ];
            const dz = 2

            drawLine(
                normalizeCoordinate(perspectiveProject(translateZ(rotateY(point1, angle),dz))),
                normalizeCoordinate(perspectiveProject(translateZ(rotateY(point2, angle), dz)))       
            )
        }
    }
    setTimeout(frame, 1000/FPS)
}
frame()