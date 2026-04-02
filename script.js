let result=[],index=0;

const posDisplay = document.getElementById('posDisplay');
const view = document.getElementById('view');
const pointer = document.getElementById('pointer');

let rect=view.getBoundingClientRect();

const ovserver = new ResizeObserver(entries => {
  rect=view.getBoundingClientRect();
})
ovserver.observe(view);

const trasformCanvas=document.createElement('canvas').getContext('2d');
trasformCanvas.canvas.width=100;
trasformCanvas.canvas.height=100;

view.addEventListener('pointerdown',e=> {
  const x = (e.x-rect.left)/rect.width;
  const y = (e.y-rect.top)/rect.height;
  console.log(x,y);
  posDisplay.innerText = `(${x.toFixed(2)}, ${y.toFixed(2)})`;
  
  trasformCanvas.drawImage(view,0,0,100,100);
  result[index]={x,y,img:trasformCanvas.canvas.toDataURL('image/jpeg',0.7)};
  pointer.style.left = `${e.x}px`;
  pointer.style.top = `${e.y}px`;
  pointer.style.display = 'block';
});

const indexDisplay = document.getElementById('indexDisplay');

document.getElementById('prev').addEventListener('click',()=>{
  if(index>0){
    index--;
    view.getContext('2d').drawImage(frames[index],0,0);
    indexDisplay.innerText = `${index+1}/${frames.length}`;
    posDisplay.innerText = `(${result[index].x.toFixed(2)}, ${result[index].y.toFixed(2)})`;
    pointer.style.left = `${result[index].x*rect.width+rect.left}px`;
    pointer.style.top = `${result[index].y*rect.height+rect.top}px`;
    pointer.style.display = 'block';
  }
});
document.getElementById('next').addEventListener('click',()=>{
  if(index<frames.length-1&&result[index]){
    index++;
    view.getContext('2d').drawImage(frames[index],0,0);
    indexDisplay.innerText = `${index+1}/${frames.length}`;
    if(result[index]){
      posDisplay.innerText = `(${result[index].x.toFixed(2)}, ${result[index].y.toFixed(2)})`;
      pointer.style.left = `${result[index].x*rect.width+rect.left}px`;
      pointer.style.top = `${result[index].y*rect.height+rect.top}px`;
      pointer.style.display = 'block';
    }
    else{
      posDisplay.innerText = `(0, 0)`;
      pointer.style.display = 'none';
    }
    
  }
});

document.getElementById('save').addEventListener('click',()=>{
  const jsonString = JSON.stringify(result);
  saveBlobSafely(jsonString, 'result.json');
});

function saveBlobSafely(jsonString, fileName) {
  // 1. 명시적으로 JSON 타입과 UTF-8 인코딩 지정
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;

  // 2. Firefox 등 일부 브라우저는 DOM에 <a> 태그가 있어야 클릭이 작동함
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  // 3. 바로 revoke 하면 다운로드 전에 취소되는 브라우저 버그 방지
  // 약간의 여유 시간(100ms)을 두고 메모리 해제
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 100);
}