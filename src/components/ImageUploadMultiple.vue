<script setup>
import { ref, watch } from "vue";
import UseSvg from "@/components/ShowSvg.vue";
import { getBase64 } from "@/assets/js/common.js";

const props = defineProps({
    modelValue: {
        type: Array,
        default: () => [],
    },
    maxSizeMb: {
        type: Number,
        default: 3,
    },
    title: {
        type: String,
        default: "附檔",
    },
});

const emit = defineEmits(["update:modelValue"]);

const createEmptyItem = () => ({
    fileName: "",
    fileString: "",
    fileUrl: "",
    fileTypeStop: false,
    fileSizeStop: false,
});

const imageList = ref(
    props.modelValue.length ? [...props.modelValue] : [createEmptyItem()]
);

watch(
    () => props.modelValue,
    (val) => {
        imageList.value = val.length ? [...val] : [createEmptyItem()];
    },
    { deep: true }
);

const updateValue = () => {
    emit("update:modelValue", imageList.value);
};

const handleChange = async (event, index) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowTypes = ["jpg", "jpeg", "png", "gif"];
    const fileType = file.name.split(".").at(-1)?.toLowerCase() || "";
    const fileSizeLimit = props.maxSizeMb * 1024 * 1024;

    imageList.value[index].fileTypeStop = !allowTypes.includes(fileType);
    imageList.value[index].fileSizeStop = file.size > fileSizeLimit;

    if (
        imageList.value[index].fileTypeStop ||
        imageList.value[index].fileSizeStop
    ) {
        event.target.value = "";
        updateValue();
        return;
    }

    imageList.value[index].fileName = file.name;
    imageList.value[index].fileString = await getBase64(file);
    imageList.value[index].fileUrl = URL.createObjectURL(file);
    imageList.value[index].fileTypeStop = false;
    imageList.value[index].fileSizeStop = false;

    event.target.value = "";
    updateValue();
};

const addItem = () => {
    imageList.value.push(createEmptyItem());
    updateValue();
};

const removeItem = (index) => {
    const item = imageList.value[index];
    if (item?.fileUrl) {
        URL.revokeObjectURL(item.fileUrl);
    }

    if (imageList.value.length === 1) {
        imageList.value[0] = createEmptyItem();
    } else {
        imageList.value.splice(index, 1);
    }

    updateValue();
};

const showImgEvent = (url) => {
    const newWindow = window.open("", "_blank");

    if (!newWindow) return;

    newWindow.document.open();
    newWindow.document.write(`
        <html>
            <head>
                <style>
                    html, body {
                        margin: 0;
                        width: 100%;
                        height: 100%;
                        background: #000;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                </style>
            </head>
            <body>
                <img src="${url}" />
            </body>
        </html>
    `);
    newWindow.document.close();
};
</script>

<template>
    <div class="fileBox">
        <template v-for="(item, index) in imageList" :key="index">
            <div class="file_area">
                <div class="file_out">
                    <div class="file_box" :class="{
                        warnStyle: item.fileTypeStop || item.fileSizeStop,
                    }">
                        <div class="file_main">
                            <p class="name">
                                {{ title }}
                                <b @click="removeItem(index)">
                                    <UseSvg name="close"></UseSvg>
                                </b>
                            </p>

                            <div>
                                <label>
                                    <input type="file" accept=".jpg,.jpeg,.png,.gif"
                                        @change="handleChange($event, index)" />

                                    <template v-if="!item.fileString">請選擇圖片</template>

                                    <a v-if="item.fileUrl" href="javascript:;" class="useImg"
                                        @click="showImgEvent(item.fileUrl)">
                                        <img class="showImg" :src="item.fileUrl" />
                                    </a>
                                </label>
                            </div>
                        </div>
                    </div>

                    <p class="warnText">
                        <template v-if="item.fileTypeStop">
                            檔案格式只接受 jpg、jpeg、png、gif
                        </template>
                        <template v-if="item.fileSizeStop">
                            檔案需小於 {{ maxSizeMb }}MB
                        </template>
                    </p>

                    <p class="remindText">
                        檔案大小限制 {{ maxSizeMb }}MB。<br />
                        僅可上傳 jpg、jpeg、png、gif。
                    </p>
                </div>
            </div>
        </template>

        <a href="javascript:;" class="c_main linkuse w_100" @click="addItem">
            + 新增圖片欄位
        </a>
    </div>
</template>

<style lang="scss" scoped>
.fileBox {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;

    .useImg {
        
        .showImg {
            max-width: 490px;
            max-height: 320px;
            object-fit: cover;
            margin: 0;
        }
    }
}
</style>