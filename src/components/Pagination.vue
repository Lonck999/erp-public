<template>
	<div class="page_box">
		<div class="page_btn">
			<a href="javascript:;" class="back" :class="{ stop: currentPage === 1 }"
				@click="pageChange(currentPage - 1)">
				<ShowSvg name="arrow_b" />
			</a>

			<template v-for="page in displayPages" :key="page">
				<span v-if="page === '...'" class="dots">...</span>
				<a v-else href="javascript:;" class="number" :class="{ focus: page === currentPage }"
					@click="pageChange(page)">
					{{ page }}
				</a>
			</template>

			<a href="javascript:;" class="next" :class="{ stop: currentPage === totalPages }"
				@click="pageChange(currentPage + 1)">
				<ShowSvg name="arrow_b" />
			</a>
		</div>

		<label class="select_box">
			<div class="select_main" :class="{ focus: isFocus }" @click="open = !open; isFocus = true">
				<!-- <select v-model="selectPage" @change="pageSizeChange()">
					<option value="10" selected>10 / page</option>
					<option value="50">50 / page</option>
					<option value="100">100 / page</option>
				</select>
				<ShowSvg name="arrow_b" /> -->

				<div class="select_display">
					{{ selectPage }} / page
				</div>

				<ShowSvg name="arrow_b" />

				<ul v-if="open" class="select_dropdown">
					<li @click.stop="changeSize(10)">10 / page</li>
					<li @click.stop="changeSize(50)">50 / page</li>
					<li @click.stop="changeSize(100)">100 / page</li>
				</ul>
			</div>
		</label>
	</div>
</template>

<script setup>
import { computed } from "@vue/reactivity";
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import ShowSvg from "@/components/ShowSvg.vue";

// props in from papa; emit out to papa
const props = defineProps({
	totalCount: {
		type: Number,
		default: 1,
	},
	pageSize: {
		type: Number,
		default: 10,
	},
	currentPage: {
		type: Number,
		default: 1,
	},
});
const emit = defineEmits(["pageChange", "pageSizeChange"]);

watch(props, () => {
	selectPage.value = props.pageSize
})

// variable
const selectPage = ref(props.pageSize);
const totalPages = computed(() => {
	return Math.ceil(props.totalCount / props.pageSize);
});

const displayPages = computed(() => {
	const total = totalPages.value;
	const current = props.currentPage;

	if (total <= 5) {
		return Array.from({ length: total }, (_, index) => index + 1);
	}

	if (current <= 3) {
		return [1, 2, 3, "...", total];
	}

	if (current >= total - 2) {
		return [1, "...", total - 2, total - 1, total];
	}

	return [1, "...", current - 1, current, current + 1, "...", total];
});

const open = ref(false);
const isFocus = ref(false);

const changeSize = (size) => {
	selectPage.value = size;
	open.value = false;
	isFocus.value = false;
	emit("pageSizeChange", size);
};

// function
const pageChange = (goToPage) => {
	if (goToPage < 1 || goToPage > totalPages.value) return;
	emit("pageChange", goToPage);
};
// const pageSizeChange = () => {
// 	emit("pageSizeChange", Number(selectPage.value));
// };

const handleClickOutside = (e) => {
	if (!e.target.closest(".select_main")) {
		open.value = false;
		isFocus.value = false;
	}
};

onMounted(() => {
	document.addEventListener("click", handleClickOutside);
});

onBeforeUnmount(() => {
	document.removeEventListener("click", handleClickOutside);
});
</script>