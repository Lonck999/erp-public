<template>
  <div class="img-verify">
    <canvas ref="verify" :width="width" :height="height" @click="handleDraw"></canvas>
  </div>
</template>

<script type="text/ecmascript-6">
import { reactive, onMounted, ref, toRefs, defineExpose } from 'vue'
export default {
  setup() {
    const verify = ref(null)
    const state = reactive({
      pool: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890', // 字串
      width: 130,
      height: 60,
      imgCode: ''
    })
    onMounted(() => {
      // 初始化繪製圖片驗證碼
      state.imgCode = draw()
    })

    // 點擊圖片重新繪製
    const handleDraw = () => {
      state.imgCode = draw()
    }

    // 亂數
    const randomNum = (min, max) => {
      return parseInt(Math.random() * (max - min) + min)
    }
    // 隨機顏色
    const randomColor = (min, max) => {
      const r = randomNum(min, max)
      const g = randomNum(min, max)
      const b = randomNum(min, max)
      return `rgb(${r},${g},${b})`
    }

    // 繪製圖片
    const draw = () => {
      // 3.填充背景顏色，背景顏色要淺一點
      const ctx = verify.value.getContext('2d')
      // 填充顏色
      ctx.fillStyle = randomColor(180, 230)
      // 填充的位置
      ctx.fillRect(0, 0, state.width, state.height)
      // 定義paramText
      let imgCode = ''
      // 4.隨機產生字串，並且隨機旋轉
      for (let i = 0; i < 4; i++) {
        // 隨機的四個字
        const text = state.pool[randomNum(0, state.pool.length)]
        imgCode += text
        // 隨機的字體大小
        const fontSize = randomNum(18, 40)
        // 字體隨機的旋轉角度
        const deg = randomNum(-30, 30)
        /*
         * 繪製文字並讓四個文字在不同的位置顯示的思路 :
         * 1、定義字體
         * 2、定義對齊方式
         * 3、填充不同的顏色
         * 4、保存當前的狀態（以防止以上的狀態受影響）
         * 5、平移translate()
         * 6、旋轉 rotate()
         * 7、填充文字
         * 8、restore出棧
         * */
        ctx.font = fontSize + 'px Simhei'
        ctx.textBaseline = 'top'
        ctx.fillStyle = randomColor(80, 150)
        /*
         * save() 方法把當前狀態的一份拷貝壓入到一個保存圖像狀態的棧中。
         * 這就允許您臨時地改變圖像狀態，
         * 然後，通過調用 restore() 來恢復以前的值。
         * save是入棧，restore是出棧。
         * 用來保存Canvas的狀態。save之後，可以調用Canvas的平移、放縮、旋轉、錯切、裁剪等操作。 restore：用來恢復Canvas之前保存的狀態。防止save後對Canvas執行的操作對後續的繪製有影響。
         *
         * */
        ctx.save()
        ctx.translate(30 * i + 21, 31)
        ctx.rotate((deg * Math.PI) / 180)
        // fillText() 方法在畫布上繪製填色的文本。文本的預設顏色是黑色。
        // 請使用 font 屬性來定義字體和字型大小，並使用 fillStyle 屬性以另一種顏色/漸變來渲染文本。
        // context.fillText(text,x,y,maxWidth);
        ctx.fillText(text, -15 + 5, -15)
        ctx.restore()
      }
      // 5.隨機產生5條干擾線,干擾線的顏色要淺一點
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.moveTo(randomNum(0, state.width), randomNum(0, state.height))
        ctx.lineTo(randomNum(0, state.width), randomNum(0, state.height))
        ctx.strokeStyle = randomColor(180, 230)
        ctx.closePath()
        ctx.stroke()
      }
      // 6.隨機產生40個干擾的小點
      for (let i = 0; i < 40; i++) {
        ctx.beginPath()
        ctx.arc(randomNum(0, state.width), randomNum(0, state.height), 1, 0, 2 * Math.PI)
        ctx.closePath()
        ctx.fillStyle = randomColor(150, 200)
        ctx.fill()
      }
      return imgCode
    }

    return {
      ...toRefs(state),
      verify,
      handleDraw
    }
  }
}
</script>
<style type="text/css">
.img-verify canvas {
  cursor: pointer;
}
</style>
