let frames;


document.getElementById('videoInput').addEventListener('change', async function(e) {
  const file = e.target.files[0];
  if (!file) return;


  try{
    frames = await extractFrames(file, 10);
    
    console.log("프레임 배열:", frames);

    // 추출된 첫 번째 프레임을 화면에 테스트로 출력 (선택 사항)
    if(frames.length > 0) {
      const img = document.getElementById('view').getContext('2d');
      img.canvas.width=frames[0].width;
      img.canvas.height=frames[0].height;
      img.clearRect(0,0,img.canvas.width,img.canvas.height);
      img.drawImage(frames[0],0,0);
      indexDisplay.innerText = `${index+1}/${frames.length}`;
    }

  }catch(error){
    console.error(error);
  }
});

/**
 * 비디오 파일에서 프레임을 추출하여 배열로 반환하는 함수
 * @param {File} file - 비디오 파일 객체
 * @param {number} fps - 초당 추출할 프레임 수
 * @returns {Promise<string[]>} - Base64 이미지 데이터가 담긴 배열
 */
async function extractFrames(file,fps=10) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    
    const frames=[];
    
    // 파일을 비디오 객체의 소스로 설정
    const videoURL = URL.createObjectURL(file);
    video.src=videoURL;
    video.muted=true;

    video.addEventListener('loadedmetadata', () => {
      const canvas = new OffscreenCanvas(video.videoWidth/2,video.videoHeight/2);
      const ctx = canvas.getContext('2d');
    
      const duration=video.duration;
      const interval=1/fps;
      let currentTime=0;
      video.addEventListener('seeked',()=>{
        ctx.drawImage(video,0,0,canvas.width,canvas.height);
        
        frames.push(canvas.transferToImageBitmap());
        currentTime += interval;
        if(currentTime <= duration) {
          video.currentTime = currentTime;
        }else{
          URL.revokeObjectURL(videoURL);
          resolve(frames);
        }
      });
      video.currentTime = currentTime;
    });

    video.addEventListener('error', (e) => {
      reject(new Error("비디오 로드 중 오류 발생"));
    });
  });
}