const fileInput = document.getElementById('fileInput');
const dropzone = document.getElementById('dropzone');
const imageList = document.getElementById('imageList');
const emptyState = document.getElementById('emptyState');
const toolbar = document.getElementById('toolbar');
const summary = document.getElementById('summary');
const counter = document.getElementById('counter');
const startDateInput = document.getElementById('startDate');
const startDate = new Date();
// ZIP guarda los segundos en saltos de 2; alineamos el inicio a esa precisión.
startDate.setMilliseconds(0);
startDate.setSeconds(Math.floor(startDate.getSeconds() / 2) * 2);
const intervalMilliseconds = 2000;
const statusText = document.getElementById('status');
const downloadBtn = document.getElementById('downloadBtn');

let images = [];
let draggedIndex = null;

function formatStartDate(date) {
  return new Intl.DateTimeFormat('es-EC', {year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(date);
}
function formatDate(date) {
  return new Intl.DateTimeFormat('es-EC', {year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(date);
}
function assignedDate(index) {
  return new Date(startDate.getTime() + index * intervalMilliseconds);
}
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
function setStatus(message) { statusText.textContent = message; }

function addFiles(fileList) {
  const selected = Array.from(fileList).filter(file => file.type.startsWith('image/'));
  if (!selected.length) { setStatus('No se encontraron archivos de imagen compatibles.'); return; }
  selected.forEach(file => images.push({file, previewUrl:URL.createObjectURL(file)}));
  fileInput.value = '';
  render();
  setStatus(`${selected.length} imagen(es) añadida(s).`);
}
function moveImage(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= images.length) return;
  [images[index], images[target]] = [images[target], images[index]];
  render();
}
function removeImage(index) {
  URL.revokeObjectURL(images[index].previewUrl);
  images.splice(index, 1);
  render();
}
function actionButton(symbol, label, action) {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'icon-button'; button.textContent = symbol;
  button.title = label; button.setAttribute('aria-label', label); button.addEventListener('click', action);
  return button;
}
function render() {
  imageList.innerHTML = '';
  const hasImages = images.length > 0;
  emptyState.hidden = hasImages; toolbar.hidden = !hasImages; summary.hidden = !hasImages;
  counter.textContent = `${images.length} ${images.length === 1 ? 'imagen' : 'imágenes'}`;
  images.forEach((item, index) => {
    const li = document.createElement('li'); li.className = 'image-item'; li.draggable = true; li.dataset.index = index;
    const thumb = document.createElement('img'); thumb.className = 'thumb'; thumb.src = item.previewUrl; thumb.alt = '';
    const info = document.createElement('div'); info.className = 'file-info';
    const name = document.createElement('div'); name.className = 'file-name'; name.textContent = item.file.name; name.title = item.file.name;
    const meta = document.createElement('div'); meta.className = 'file-meta'; meta.textContent = `${formatBytes(item.file.size)} · ${item.file.type || 'imagen'}`;
    const date = document.createElement('div'); date.className = 'assigned-date'; date.textContent = `Fecha asignada: ${formatDate(assignedDate(index))}`;
    info.append(name, meta, date);
    const actions = document.createElement('div'); actions.className = 'item-actions';
    const up = actionButton('↑','Subir',() => moveImage(index,-1));
    const down = actionButton('↓','Bajar',() => moveImage(index,1));
    const remove = actionButton('×','Quitar imagen',() => removeImage(index)); remove.classList.add('remove');
    up.disabled = index === 0; down.disabled = index === images.length - 1;
    actions.append(up,down,remove); li.append(thumb,info,actions);
    li.addEventListener('dragstart',() => {draggedIndex=index;li.classList.add('drag-over');});
    li.addEventListener('dragend',() => {draggedIndex=null;document.querySelectorAll('.image-item').forEach(el=>el.classList.remove('drag-over'));});
    li.addEventListener('dragover',event => {event.preventDefault();li.classList.add('drag-over');});
    li.addEventListener('dragleave',() => li.classList.remove('drag-over'));
    li.addEventListener('drop',event => {
      event.preventDefault(); const target=Number(li.dataset.index);
      if (draggedIndex===null || draggedIndex===target) return;
      const [moved]=images.splice(draggedIndex,1); images.splice(target,0,moved); draggedIndex=null; render();
    });
    imageList.appendChild(li);
  });
  if (hasImages) {
    document.getElementById('firstDate').textContent = formatDate(assignedDate(0));
    document.getElementById('lastDate').textContent = formatDate(assignedDate(images.length-1));
  }
}
function uniqueFileName(originalName, usedNames) {
  let candidate=originalName;
  if (!usedNames.has(candidate.toLowerCase())) {usedNames.add(candidate.toLowerCase());return candidate;}
  const dot=originalName.lastIndexOf('.');
  const stem=dot>0?originalName.slice(0,dot):originalName;
  const extension=dot>0?originalName.slice(dot):'';
  let number=2;
  do {candidate=`${stem} (${number})${extension}`;number++;} while(usedNames.has(candidate.toLowerCase()));
  usedNames.add(candidate.toLowerCase()); return candidate;
}
async function createZip() {
  if (!images.length) return;
  if (typeof JSZip==='undefined') {setStatus('No se pudo cargar JSZip. Comprueba tu conexión a Internet y recarga la página.');return;}
  if (startDate.getFullYear()<1980 || startDate.getFullYear()>2107) {setStatus('El formato ZIP admite fechas desde 1980 hasta 2107.');return;}
  downloadBtn.disabled=true; downloadBtn.textContent='Preparando archivo ZIP…'; setStatus('Creando el ZIP. No cierres esta pestaña.');
  try {
    const zip=new JSZip(); const usedNames=new Set();
    for (let i=0;i<images.length;i++) {
      const date=assignedDate(i);
      if (date.getFullYear()>2107) throw new Error('Una de las fechas supera el año 2107. Reduce el intervalo.');
      zip.file(uniqueFileName(images[i].file.name,usedNames),images[i].file,{date,compression:'STORE',createFolders:false});
    }
    const blob=await zip.generateAsync({type:'blob',compression:'STORE'});
    const url=URL.createObjectURL(blob); const link=document.createElement('a');
    link.href=url; link.download='imagenes_ordenadas.zip'; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    setStatus('¡ZIP creado! Extrae su contenido para aplicar las fechas a los archivos.');
  } catch(error) {setStatus(error.message || 'Ocurrió un error al crear el ZIP.');}
  finally {downloadBtn.disabled=false;downloadBtn.textContent='↓ Crear y descargar ZIP';}
}

fileInput.addEventListener('change',event=>addFiles(event.target.files));
document.getElementById('addMore').addEventListener('click',()=>fileInput.click());
document.getElementById('clearAll').addEventListener('click',()=>{images.forEach(item=>URL.revokeObjectURL(item.previewUrl));images=[];render();setStatus('');});

downloadBtn.addEventListener('click',createZip);
dropzone.addEventListener('dragover',event=>{event.preventDefault();dropzone.classList.add('dragging');});
dropzone.addEventListener('dragleave',()=>dropzone.classList.remove('dragging'));
dropzone.addEventListener('drop',event=>{event.preventDefault();dropzone.classList.remove('dragging');addFiles(event.dataTransfer.files);});
startDateInput.value=formatStartDate(startDate);
render();
