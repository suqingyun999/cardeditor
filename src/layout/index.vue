<script setup>
import { ref, onMounted } from "vue";
import { useMessage } from "naive-ui";
import "vue-cropper/dist/index.css";
import { VueCropper } from "vue-cropper";

const message = useMessage();
const covercardRef = ref(null);
const backcardRef = ref(null);
const cropperRef = ref(null);

const cardData = ref({
  // 卡名
  name: "帝国士兵",
  // 效果
  effect: "选择场上一只生物，对其造成50点伤害。",
  // 卡片类型
  type: "生物牌",
  // 能量
  level: 4,
  // 生物牌势力
  sl: "凡",
  // 生物牌元素
  ys: "土",
  // 生物牌职业
  zz: "人族",
  // 生物牌职业
  zy: "战士",
  // 生物牌力量
  ce: 100,
  // 生物牌生命
  hp: 100,
  // 卡图
  cardImage: "",
});

// 需要截取的原始图片
const originalImage = ref();
// 卡图旋转的角度
const rx = ref(0);
const ry = ref(0);
// 动画id
let requestId = null;
// 截取卡图弹框
const showModal = ref(false);

const typeOptions = [
  {
    label: "生物牌",
    value: "生物牌",
  },
  {
    label: "法术牌",
    value: "法术牌",
  },
  {
    label: "道具牌",
    value: "道具牌",
  },
];

const slOptions = [
  {
    label: "神",
    value: "神",
  },
  {
    label: "仙",
    value: "仙",
  },
  {
    label: "凡",
    value: "凡",
  },
  {
    label: "妖",
    value: "妖",
  },
  {
    label: "魔",
    value: "魔",
  },
  {
    label: "冥",
    value: "冥",
  },
];

const ysOptions = [
  {
    label: "金",
    value: "金",
  },
  {
    label: "木",
    value: "木",
  },
  {
    label: "水",
    value: "水",
  },
  {
    label: "火",
    value: "火",
  },
  {
    label: "土",
    value: "土",
  },
  {
    label: "光",
    value: "光",
  },
  {
    label: "风",
    value: "风",
  },
  {
    label: "雷",
    value: "雷",
  },
];

const zzOptions = [
  {
    label: "人族",
    value: "人族",
  },
  {
    label: "兽族",
    value: "兽族",
  },
  {
    label: "龙族",
    value: "龙族",
  },
  {
    label: "翼族",
    value: "翼族",
  },
  {
    label: "水族",
    value: "水族",
  },
  {
    label: "鱼族",
    value: "鱼族",
  },
  {
    label: "植物族",
    value: "植物族",
  },
  {
    label: "金属族",
    value: "金属族",
  },
  {
    label: "土石族",
    value: "土石族",
  },
];

const zyOptions = [
  {
    label: "战士",
    value: "战士",
  },
  {
    label: "法师",
    value: "法师",
  },
  {
    label: "射手",
    value: "射手",
  },
  {
    label: "刺客",
    value: "刺客",
  },
  {
    label: "坦克",
    value: "坦克",
  },
  {
    label: "谋士",
    value: "谋士",
  },
  {
    label: "医师",
    value: "医师",
  },
  {
    label: "辅助",
    value: "辅助",
  },
  {
    label: "斥候",
    value: "斥候",
  },
];

const rules = {
  ce: [
    {
      required: true,
      validator(rule, value) {
        if (value % 10 !== 0) {
          return new Error("力量必须为10的整数倍");
        }
        return true;
      },
      trigger: ["input", "blur"],
    },
  ],
  hp: [
    {
      required: true,
      validator(rule, value) {
        if (value % 10 !== 0) {
          return new Error("生命必须为10的整数倍");
        }
        return true;
      },
      trigger: ["input", "blur"],
    },
  ],
};

// 绘制卡牌背景
const drawbackground = (type = "生物牌") => {
  let colorArray = ["#C38F68", "#E5C7AF"];
  if (type == "生物牌") {
    colorArray = ["#C38F68", "#E5C7AF"];
  } else if (type == "法术牌") {
    colorArray = ["#018971", "#BFD8D2"];
  } else if (type == "道具牌") {
    colorArray = ["#597BBA", "#C9D0EA"];
  }
  // 绘制外边框
  ctx.fillStyle = "#4A4E67";
  ctx.fillRect(0, 0, 570, 880);
  ctx.fillStyle = colorArray[0];
  ctx.fillRect(20, 20, 530, 840);
  // 绘制内边框
  ctx.fillStyle = "#4A4E67";
  ctx.fillRect(30, 30, 510, 820);
  ctx.fillStyle = colorArray[0];
  ctx.fillRect(35, 35, 500, 810);
  // 绘制标题框
  ctx.fillStyle = colorArray[1];
  ctx.fillRect(35, 35, 500, 50);
  // 绘制图片框
  ctx.fillStyle = "#4A4E67";
  ctx.fillRect(30, 85, 510, 510);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(35, 90, 500, 500);
  // // 绘制效果框
  ctx.fillStyle = "#4A4E67";
  ctx.fillRect(45, 625, 480, 210);
  ctx.fillStyle = colorArray[1];
  ctx.fillRect(50, 630, 470, 200);
};

// 更新势力
const updateSL = (value) => {
  ctx.fillStyle = "#E5C7AF";
  ctx.fillRect(35, 35, 50, 50);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#4A4E67";
  ctx.beginPath();
  ctx.arc(60, 60, 20, 0, Math.PI * 2);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = "#4A4E67";
  ctx.font = "24px serif";
  ctx.fillText(value, 48, 70);
};

// 更新元素
const updateYS = (value) => {
  ctx.fillStyle = "#E5C7AF";
  ctx.fillRect(485, 35, 50, 50);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#4A4E67";
  ctx.beginPath();
  ctx.arc(510, 60, 20, 0, Math.PI * 2);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = "#4A4E67";
  ctx.font = "24px serif";
  ctx.fillText(value, 498, 70);
};

// 更新种族
const updateZZ = (value) => {
  ctx.fillStyle = "#E5C7AF";
  ctx.fillRect(35, 550, 150, 40);
  ctx.fillStyle = "#4A4E67";
  ctx.font = "20px serif";
  ctx.fillText(value, 35 + (150 - ctx.measureText(value).width) / 2, 578);
};

// 更新职业
const updateZY = (value) => {
  ctx.fillStyle = "#E5C7AF";
  ctx.fillRect(385, 550, 150, 40);
  ctx.fillStyle = "#4A4E67";
  ctx.font = "20px serif";
  ctx.fillText(value, 385 + (150 - ctx.measureText(value).width) / 2, 578);
};

// 更新力量
const updateCE = (value) => {
  ctx.fillStyle = "#E5C7AF";
  ctx.fillRect(190, 550, 190, 40);
  ctx.fillStyle = "#4A4E67";
  ctx.font = "20px serif";
  ctx.fillText(
    `力量:${value}·生命:${cardData.value.hp}`,
    190 +
      (190 - ctx.measureText(`力量:${value}·生命:${cardData.value.hp}`).width) /
        2,
    578
  );
};
// 更新生命
const updateHP = (value) => {
  ctx.fillStyle = "#E5C7AF";
  ctx.fillRect(190, 550, 190, 40);
  ctx.fillStyle = "#4A4E67";
  ctx.font = "20px serif";
  ctx.fillText(
    `力量:${cardData.value.ce}·生命:${value}`,
    190 +
      (190 - ctx.measureText(`力量:${cardData.value.ce}·生命:${value}`).width) /
        2,
    578
  );
};

// 更新能量
const updateLevel = (value) => {
  if (cardData.value.type == "生物牌") {
    ctx.fillStyle = "#C38F68";
  } else if (cardData.value.type == "法术牌") {
    ctx.fillStyle = "#018971";
  } else if (cardData.value.type == "道具牌") {
    ctx.fillStyle = "#597BBA";
  }
  ctx.fillRect(195, 595, 330, 30);
  ctx.fillStyle = "#4A4E67";
  for (let i = 0; i < value; i++) {
    ctx.beginPath();
    ctx.arc(515 - i * 30, 610, 10, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  }
};

// 更新卡名
const updateName = (name) => {
  if (cardData.value.type == "生物牌") {
    ctx.fillStyle = "#E5C7AF";
  } else if (cardData.value.type == "法术牌") {
    ctx.fillStyle = "#BFD8D2";
  } else if (cardData.value.type == "道具牌") {
    ctx.fillStyle = "#C9D0EA";
  }
  ctx.fillRect(85, 35, 400, 50);
  ctx.fillStyle = "#4A4E67";
  ctx.font = "24px serif";
  let title = ctx.measureText(name);
  ctx.fillText(name, 85 + (400 - title.width) / 2, 70);
};

// 处理文本换行
function wrapTextFn(text, maxWidth) {
  if (!text) return [];
  // 将文本按字符分割成数组
  const words = text.split("");
  let lines = [];
  let currentLine = "";
  // 遍历每个字符
  for (let i = 0; i < words.length; i++) {
    // word为当前字符
    const word = words[i];
    // 当前行内容存在则  当前行内容+当前字符  即累加当前行内容
    // 当前行内容不存在则 当前行直接赋值为当前字符  即初始行内容赋值
    const testLine = currentLine ? `${currentLine}${word}` : word;
    // 获取当前行的宽度
    const metrics = ctx.measureText(testLine);
    // 如果当前行的宽度超过了最大宽度
    if (metrics.width > maxWidth) {
      // 将当前行添加到结果中
      lines.push(currentLine);
      // 开始新行
      currentLine = word;
    } else {
      // 否则继续构建当前行
      currentLine = testLine;
    }
  }
  // 如果当前行还有内容，则将其添加到结果中
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

// 更新效果
const updateEffect = (value) => {
  if (cardData.value.type == "生物牌") {
    ctx.fillStyle = "#E5C7AF";
  } else if (cardData.value.type == "法术牌") {
    ctx.fillStyle = "#BFD8D2";
  } else if (cardData.value.type == "道具牌") {
    ctx.fillStyle = "#C9D0EA";
  }
  ctx.fillRect(50, 630, 470, 200);
  ctx.fillStyle = "#4A4E67";
  ctx.font = "16px serif";
  const lines = wrapTextFn(value, 460);

  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], 60, 650 + i * 25);
  }
};

// 绘制生物牌数值框
const drawValue = () => {
  ctx.fillStyle = "#4A4E67";
  ctx.fillRect(30, 545, 510, 50);
  ctx.fillStyle = "#E5C7AF";
  ctx.fillRect(35, 550, 500, 40);
  ctx.fillStyle = "#4A4E67";
  ctx.fillRect(185, 545, 200, 50);
  ctx.fillStyle = "#E5C7AF";
  ctx.fillRect(190, 550, 190, 40);
  updateZZ(cardData.value.zz);
  updateZY(cardData.value.zy);
  updateCE(cardData.value.ce);
  updateHP(cardData.value.hp);
};

// 更新卡片类型
const updateType = (value) => {
  if (value == "生物牌") {
    drawbackground("生物牌");
    updateName(cardData.value.name);
    updateLevel(cardData.value.level);
    updateEffect(cardData.value.effect);
    updateSL(cardData.value.sl);
    updateYS(cardData.value.ys);
    drawValue();

    // 绘制生物牌类型名称
    ctx.fillStyle = "#C38F68";
    ctx.fillRect(45, 595, 195, 30);
    ctx.fillStyle = "#4A4E67";
    ctx.font = "16px serif";
    ctx.fillText(value, 45, 615);
    const img = new Image();
    img.src = cardData.value.cardImage;
    img.onload = () => {
      ctx.drawImage(img, 35, 90, 500, 500);
      drawValue();
    };
  } else {
    drawbackground(value);
    updateName(cardData.value.name);
    updateLevel(cardData.value.level);
    updateEffect(cardData.value.effect);
    ctx.fillStyle = value == "法术牌" ? "#018971" : "#597BBA";
    ctx.fillRect(45, 595, 195, 30);
    ctx.fillStyle = "#4A4E67";
    ctx.font = "16px serif";
    ctx.fillText(value, 45, 615);
    const img = new Image();
    img.src = cardData.value.cardImage;
    img.onload = () => {
      ctx.drawImage(img, 35, 90, 500, 500);
    };
  }
};

// 更新卡图
const updateImage = () => {
  if (!cropperRef.value) return;
  cropperRef.value.startCrop();
  cropperRef.value.getCropBlob((data) => {
    const img = new Image();
    cardData.value.cardImage = URL.createObjectURL(data);
    img.src = URL.createObjectURL(data);
    img.onload = () => {
      ctx.drawImage(img, 35, 90, 500, 500);
      if (cardData.value.type == "生物牌") {
        drawValue();
      }
      showModal.value = false;
      URL.revokeObjectURL(img.src);
    };
  });
};

// 选择需要裁剪的卡图
const changeImage = (e) => {
  originalImage.value = URL.createObjectURL(e.target.files[0]);
};

// 重置
const reset = () => {
  cancelAnimationFrame(requestId);
  requestId = null;
  rx.value = 0;
  ry.value = 0;
  cardData.value = {
    // 卡名
    name: "帝国士兵",
    // 效果
    effect: "选择场上一只生物，对其造成50点伤害。",
    // 卡片类型
    type: "生物牌",
    // 能量
    level: 4,
    // 生物牌势力
    sl: "凡",
    // 生物牌元素
    ys: "土",
    // 生物牌职业
    zz: "人族",
    // 生物牌职业
    zy: "战士",
    // 生物牌力量
    ce: 100,
    // 生物牌生命
    hp: 100,
    // 卡图
    cardImage: "",
  };
  URL.revokeObjectURL(cardData.value.cardImage);
  drawbackground();
  updateType("生物牌");
  updateName(cardData.value.name);
  updateLevel(cardData.value.level);
  updateEffect(cardData.value.effect);
};

// 将DataURL转化为File
const dataURLtoFile = (dataUrl, fileName) => {
  let arr = dataUrl.split(",");
  let mime = arr[0].match(/:(.*?);/)[1];
  let bstr = atob(arr[1]);
  let n = bstr.length;
  let u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], fileName, { type: mime });
};

// 导出图片
const download = () => {
  try {
    const imgUrl = covercardRef.value.toDataURL("image/png");
    const file = dataURLtoFile(imgUrl, cardData.value.name);
    const a = document.createElement("a");
    a.download = cardData.value.name;
    a.href = URL.createObjectURL(file);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(file);
  } catch (e) {
    console.log(e);
    message.error(e.message);
  }
};

// 鼠标移入卡片
const mousemove = (e) => {
  cancelAnimationFrame(requestId);
  requestId = null;
  rx.value = (e.offsetY / 880) * 40 - 20;
  ry.value = (e.offsetX / 570) * 50 - 25;
};

// 鼠标移出卡片
const mouseleave = () => {
  rx.value = 0;
  ry.value = 0;
};

// 旋转动画
const rotate = () => {
  if (requestId) {
    cancelAnimationFrame(requestId);
    requestId = null;
    return;
  }
  function animation() {
    if (ry.value >= 360) {
      ry.value = 0;
    }
    ry.value += 1;
    requestId = requestAnimationFrame(animation);
  }
  requestId = requestAnimationFrame(animation);
};

let ctx = null;
let ctxback = null;
onMounted(() => {
  ctx = covercardRef.value.getContext("2d");
  updateType("生物牌");
  ctxback = backcardRef.value.getContext("2d");
  // 创建渐变
  const grd = ctx.createRadialGradient(285, 440, 0, 285, 440, 800);
  grd.addColorStop(0, "#4A4E67");
  grd.addColorStop(1, "#999999");
  // 用渐变填充
  ctxback.fillStyle = grd;
  ctxback.fillRect(0, 0, 570, 880);
});
</script>

<template>
  <div class="wrap">
    <div class="canvas-box">
      <div class="container" @mousemove="mousemove" @mouseleave="mouseleave">
        <canvas
          ref="covercardRef"
          id="covercard"
          width="570"
          height="880"
          :style="{
            transform: `rotateX(${rx}deg) rotateY(${-ry}deg)`,
          }"
        >
        </canvas>
        <canvas
          ref="backcardRef"
          id="canvascardback"
          width="570"
          height="880"
          :style="{
            transform: `rotateX(${rx}deg) rotateY(${180 - ry}deg)`,
          }"
        >
        </canvas>
      </div>
    </div>
    <div class="btn-box">
      <n-form
        ref="formRef"
        :model="cardData"
        :rules="rules"
        label-placement="left"
        label-width="auto"
        require-mark-placement="right-hanging"
        style="width: 100%"
      >
        <n-grid x-gap="24" :cols="2">
          <n-gi :span="2">
            <n-divider> 基础设置 </n-divider>
          </n-gi>
          <n-gi :span="2">
            <n-form-item label="类型">
              <n-select
                v-model:value="cardData.type"
                :options="typeOptions"
                @update:value="updateType"
              />
            </n-form-item>
          </n-gi>
          <n-gi :span="2">
            <n-form-item label="卡名">
              <n-input
                v-model:value="cardData.name"
                type="text"
                placeholder="卡名"
                maxlength="16"
                show-count
                @change="updateName"
              />
            </n-form-item>
          </n-gi>

          <n-gi :span="2">
            <n-form-item label="能量">
              <n-input-number
                v-model:value="cardData.level"
                :min="0"
                :max="9"
                :step="1"
                :precision="0"
                style="width: 100%"
                @update:value="updateLevel"
              />
            </n-form-item>
          </n-gi>

          <n-gi :span="2">
            <n-form-item label="卡图">
              <n-button
                @click="showModal = true"
                strong
                secondary
                style="width: 100%"
              >
                选择卡图
              </n-button>
            </n-form-item>
          </n-gi>

          <n-gi :span="2">
            <n-form-item label="效果">
              <n-input
                v-model:value="cardData.effect"
                type="textarea"
                placeholder="效果"
                maxlength="224"
                show-count
                :autosize="{
                  minRows: 5,
                }"
                @change="updateEffect"
              />
            </n-form-item>
          </n-gi>

          <template v-if="cardData.type == '生物牌'">
            <n-gi :span="2">
              <n-divider> 生物数值 </n-divider>
            </n-gi>

            <n-gi :span="1">
              <n-form-item label="势力">
                <n-select
                  v-model:value="cardData.sl"
                  :options="slOptions"
                  @update:value="updateSL"
                />
              </n-form-item>
            </n-gi>

            <n-gi :span="1">
              <n-form-item label="元素">
                <n-select
                  v-model:value="cardData.ys"
                  :options="ysOptions"
                  @update:value="updateYS"
                />
              </n-form-item>
            </n-gi>

            <n-gi :span="1">
              <n-form-item label="种族">
                <n-select
                  v-model:value="cardData.zz"
                  :options="zzOptions"
                  @update:value="updateZZ"
                />
              </n-form-item>
            </n-gi>

            <n-gi :span="1">
              <n-form-item label="职业">
                <n-select
                  v-model:value="cardData.zy"
                  :options="zyOptions"
                  @update:value="updateZY"
                />
              </n-form-item>
            </n-gi>

            <n-gi :span="1">
              <n-form-item :show-require-mark="false" label="力量" path="ce">
                <n-input-number
                  v-model:value="cardData.ce"
                  :min="0"
                  :max="990"
                  :step="10"
                  :precision="0"
                  style="width: 100%"
                  @update:value="updateCE"
                />
              </n-form-item>
            </n-gi>

            <n-gi :span="1">
              <n-form-item :show-require-mark="false" label="生命" path="hp">
                <n-input-number
                  v-model:value="cardData.hp"
                  :min="0"
                  :max="990"
                  :step="10"
                  :precision="0"
                  style="width: 100%"
                  @update:value="updateHP"
                />
              </n-form-item>
            </n-gi>
          </template>
        </n-grid>

        <n-divider> 操作 </n-divider>

        <n-grid y-gap="24" :cols="1">
          <n-gi>
            <n-button @click="rotate" style="width: 100%; height: 48px">
              旋转
            </n-button>
          </n-gi>
          <n-gi>
            <n-button @click="reset" style="width: 100%; height: 48px">
              重置
            </n-button>
          </n-gi>
          <n-gi>
            <n-button
              type="primary"
              @click="download"
              style="width: 100%; height: 48px"
            >
              导出
            </n-button>
          </n-gi>
        </n-grid>
      </n-form>
    </div>
  </div>

  <n-modal
    v-model:show="showModal"
    class="custom-card"
    preset="card"
    style="width: 800px"
    title="卡图"
    size="huge"
    :bordered="false"
  >
    <div style="display: flex; justify-content: center">
      <vue-cropper
        ref="cropperRef"
        :img="originalImage"
        :auto-crop="true"
        :center-box="true"
        autoCropWidth="500"
        autoCropHeight="500"
        style="width: 100%; height: 600px"
      />
    </div>
    <template #header>
      <input type="file" accept="image/*" @change="changeImage" />
    </template>
    <template #footer>
      <div style="display: flex; justify-content: flex-end; gap: 20px">
        <n-button type="primary" @click="updateImage"> 确定 </n-button>
      </div>
    </template>
  </n-modal>
</template>

<style lang="less" scoped>
.wrap {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;

  .canvas-box {
    width: 50%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: #eee;

    .container {
      position: relative;
      width: 570px;
      height: 880px;
      perspective: 2000px;
    }

    #covercard {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      backface-visibility: hidden;
      box-shadow: 0px 0px 16px 6px rgba(0, 0, 0, 0.3);
    }

    #canvascardback {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      backface-visibility: hidden;
      box-shadow: 0px 0px 16px 6px rgba(0, 0, 0, 0.3);
    }
  }

  .btn-box {
    width: 50%;
    display: flex;
    justify-content: center;
    padding: 0 40px;
  }
}
</style>
