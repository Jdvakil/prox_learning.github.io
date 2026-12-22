'use strict';

function svg(tag, attributes, parent) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}

// Projected centers and field corners for selected sensors, in the Blender camera view.
const fields = [
  [[355,323],[233,386],[142,336],[197,188],[289,237]],
  [[485,417],[582,438],[651,531],[518,619],[450,525]],
  [[640,123],[489,-34],[530,10],[464,152],[423,108]],
  [[843,170],[927,205],[776,154],[821,13],[972,64]],
  [[816,475],[966,556],[830,522],[855,367],[990,401]],
  [[730,499],[742,625],[595,570],[645,422],[793,477]],
];
const overlay = document.querySelector('#fields');
for (const [origin, a, b, , d] of fields) {
  const group = svg('g', {fill:'#1260fb'}, overlay);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const [x,y] = a.map((v, i) => v + ((b[i]-v)*(col+.5) + (d[i]-v)*(row+.5))/8);
      svg('line', {x1:origin[0],y1:origin[1],x2:x,y2:y,stroke:'#318fff','stroke-width':.8,opacity:.15}, group);
      svg('circle', {cx:x,cy:y,r:1.85,opacity:.66}, group);
    }
  }
}
const arm = document.querySelector('#arm');
const skin = arm.querySelector('.switch');
const views = [...arm.querySelectorAll('.mode button')];
const hardware = arm.querySelector('.hardware');
const simulation = arm.querySelector('.skin');
const skinDescription = simulation.alt;

function showRobot(real) {
  views[0].setAttribute('aria-pressed', String(!real));
  views[1].setAttribute('aria-pressed', String(real));
  arm.classList.toggle('real', real);
  hardware.hidden = !real;
  simulation.hidden = real;
  arm.querySelector('.bare').hidden = real;
  arm.querySelector('.photo-label').hidden = !real;
  skin.hidden = real;
}
views.forEach((button, i) => button.onclick = () => showRobot(i === 1));
skin.onclick = () => {
  const off = arm.classList.toggle('off');
  skin.setAttribute('aria-checked', String(!off));
  simulation.alt = off ? 'Bare Franka FR3 arm' : skinDescription;
};
arm.querySelector('.view-controls').hidden = false;

const video = document.querySelector('video');
document.querySelector('#watch').onclick = () => {
  if (video.ended) video.currentTime = 0;
  video.play().catch(() => video.focus());
};
const inspect = document.querySelector('#inspect');
inspect.hidden = false;
inspect.onclick = () => {
  video.pause();
  video.currentTime = 6.55;
  video.focus({preventScroll:true});
  video.scrollIntoView({block:'center'});
};

// Collision-free placement percentages from Tables I, II and the room appendix.
const experiments = [
  {summary:'PC-ACT averaged 87.5% against 42.7% for ACT across ten rooms, with 100 matched scenes per room.',
   rows:[['Pantry shelf',45,94],['Pantry shelf II',45,98],['Pantry push',45,83],
         ['Laboratory bench',33,92],['Under-sink cabinet',30,68],['Kitchen counter',47,60],
         ['Hanging cups',35,93],['Refrigerator',63,96],['Kitchen cabinet',39,97],['Home-office desk',45,94]]},
  {summary:'Both policies averaged 77.6% across five visible-obstacle tasks, with 50 scenes per task.',
   rows:[['Fume-hood pushing',66,74],['Shelf pick-and-place',46,52],['Shelf pushing',78,66],
         ['Kitchen pick-and-place',98,96],['Kitchen pushing',100,100]]}
];
const choices = document.querySelector('.choices');
const buttons = [...choices.children];
function chart(index) {
  buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
  const bars = document.querySelector('#bars');
  bars.replaceChildren();
  for (const [name, act, pcact] of experiments[index].rows) {
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.textContent = name;
    const plot = svg('svg', {role:'img','aria-label':'ACT '+act+'%, PC-ACT '+pcact+'%'}, row);
    [act,pcact].forEach((value,i) => {
      svg('rect', {y:5+i*17,width:value+'%',height:11,rx:3,fill:i?'#1556eb':'#abb9d1'},plot);
      svg('text', {x:value+'%',dx:6,y:15+i*17},plot).textContent = value+'%';
    });
    bars.append(row);
  }
  document.querySelector('#chart-text').textContent = experiments[index].summary;
}
buttons.forEach((button,i) => button.onclick = () => chart(i));
choices.hidden = false;
chart(0);

const copy = document.querySelector('#copy');
copy.hidden = false;
copy.onclick = async () => {
  const text = document.querySelector('#bibtex');
  try {
    await navigator.clipboard.writeText(text.textContent);
    copy.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(text);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = 'Selected for manual copy';
  }
  setTimeout(() => copy.textContent = 'Copy BibTeX', 3000);
};
