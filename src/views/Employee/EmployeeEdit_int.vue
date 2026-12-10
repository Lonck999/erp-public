<template>
  <div class="content_box">
    <UserInformation />
    <DepartmentSelect
      :companyId="companyIdModel"
      @departmentTree="getDepartmentTreeData"
    />
    <FileView>
      <p class="file_name">{{ fileName }}</p>
      <img :src="fileUrl" />
    </FileView>
    <LightBox :lightBoxSwitch="remindLightBoxSwitch" :small="true">
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/warning.svg" />
        <p>
          {{ store.resultErrorMessage }}
        </p>
      </div>
      <div class="btn_box jcc">
        <router-link
          v-if="routerLink.switch"
          :to="{
            name: routerLink.permission
              ? 'CheckInList'
              : routerLink.departmentPermission
              ? 'DepartmentList'
              : 'EmployeeList',
          }"
          class="btn deep l_size long_size"
        >
          <template v-if="routerLink.departmentPermission">
            前往部門管理
          </template>
          <template v-else>
            {{ routerLink.permission ? "前往打卡規則管理" : "返回列表" }}
          </template>
        </router-link>
        <a
          v-else
          href="javascript:;"
          class="btn deep l_size long_size"
          @click="remindLightBoxSwitch = false"
        >
          關閉
        </a>
      </div>
    </LightBox>
    <LightBox
      :lightBoxSwitch="successLightBoxSwitch"
      :small="true"
      class="clock_jump"
    >
      <div class="light_remind_text normal">
        <img src="@/assets/img/icon/check-mark.svg" />
        <p>編輯成功</p>
        <p>若有權限相關變動須重新登入後生效</p>
      </div>
      <div class="btn_box jcc ffc">
        <router-link
          v-if="toSalarySetting"
          :to="{
            name: 'SalarySetting',
            params: {
              companyId: companyIdModel,
              employeeId: leave.employeeCode,
              isView: 0,
            },
          }"
          class="btn yellow l_size long_size"
          @click="successLightBoxSwitch = false"
        >
          前往薪資管理
        </router-link>
        <router-link
          v-else
          :to="{ name: 'EmployeeList' }"
          class="btn deep l_size long_size"
          @click="successLightBoxSwitch = false"
        >
          返回列表
        </router-link>
      </div>
    </LightBox>
    <p class="out_title">{{ title }}</p>
    
    <Form
      class="content_main mt_0"
      id="employeeForm"
      name="employeeForm"
      @submit="saveEmployeeEdit"
      @invalid-submit="onInvalidSubmit"
      :validation-schema="schema"
      v-slot="{ errors }"
    >
      <div class="label_form">
        <div
          class="select_box fullup"
          :class="{ type_red: errors.companyIdModel }"
        >
          <label class="select_main">
            <Field
              required
              v-model="companyIdModel"
              @change="companyNameChange"
              name="companyIdModel"
              as="select"
            >
              <option value="" selected disabled>請選擇</option>
              <template
                v-for="(dropdownCompany, id) in dropdownCompanyList"
                :key="id"
              >
                <option :value="dropdownCompany.value" selected>
                  {{ dropdownCompany.text }}
                </option>
              </template>
            </Field>
            <b class="title">*公司名稱</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.companyIdModel" class="remind_text">
            {{ errors.companyIdModel }}
          </span>
        </div>
        <div class="select_box" :class="{ type_red: errors.shiftType }">
          <label class="select_main">
            <Field
              required
              v-model="store.putData.shiftType"
              name="shiftType"
              as="select"
            >
              <option value="" selected disabled>請選擇</option>
              <template v-for="(item, id) in dropdownShiftTypeList" :key="id">
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </Field>
            <b class="title">*工時制度</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.shiftType" class="remind_text">
            {{ errors.shiftType }}
          </span>
        </div>
        <div class="select_box" :class="{ type_red: errors.computeLeaveType }">
          <label class="select_main">
            <Field
              required
              v-model="store.putData.computeLeaveType"
              name="computeLeaveType"
              as="select"
            >
              <option value="" selected disabled>請選擇</option>
              <template
                v-for="(item, id) in dropdownComputeLeaveTypeList"
                :key="id"
              >
                <option :value="item.value">{{ item.text }}</option>
              </template>
            </Field>
            <b class="title">*特休請領制度</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.computeLeaveType" class="remind_text">
            {{ errors.computeLeaveType }}
          </span>
        </div>
        <!-- <div class="text_box" :class="{ type_red: errors.transferAccount }">
          <label class="text_main">
            <Field type="text" required name="transferAccount" />
            <b class="title">*轉帳帳號</b>
          </label>
          <span v-show="errors.transferAccount" class="remind_text">
            {{ errors.transferAccount }}
          </span>
        </div> -->
        <div class="select_box full" :class="{ type_red: errors.clocktime }">
          <label class="select_main">
            <Field
              required
              v-model="store.putData.clocktimeId"
              name="clocktime"
              as="select"
            >
              <option value="" selected disabled>請選擇</option>
              <template v-for="(data, id) in dropdownClocktimeList" :key="id">
                <option :value="data.value" selected>{{ data.text }}</option>
              </template>
            </Field>
            <b class="title">*上班時段</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.clocktime" class="remind_text">
            {{ errors.clocktime }}
          </span>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeeName }">
          <label class="text_main">
            <Field
              type="text"
              required
              v-model.trim="store.putData.employeeName"
              name="employeeName"
            />
            <b class="title">*姓名</b>
          </label>
          <span v-show="errors.employeeName" class="remind_text">
            {{ errors.employeeName }}
          </span>
        </div>
        <div class="text_box">
          <label class="text_main">
            <input
              required
              type="text"
              v-model.trim="store.putData.employeeEnglishName"
            />
            <b class="title">英文姓名</b>
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="department_box">
          <template v-for="(select, id) in dropdownDepartmentList" :key="id">
            <div
              class="select_box"
              :class="{
                type_red: errors.departmentId && fakeYap,
              }"
              v-if="
                id === 0 ||
                (departmentNameSelect[id - 1] && departmentNameSelect[0])
              "
            >
              <label class="select_main">
                <select
                  name="departmentId"
                  required
                  v-model="departmentNameSelect[id]"
                  @change="departmentEvent(departmentNameSelect[id])"
                >
                  <!-- <option value="" disabled>部門</option> -->
                  <option :value="null" v-if="id !== 0">無</option>
                  <template
                    v-if="typeof select.length === 'number'"
                    v-for="(dropdownDepartment, optionId) in select"
                    :key="id"
                  >
                    <option
                      :value="dropdownDepartment.value"
                      v-if="
                        dropdownDepartment.parentId ===
                        departmentNameSelect[id - 1]
                      "
                    >
                      {{ dropdownDepartment.text }}
                    </option>
                  </template>
                  <template v-else>
                    <option :value="select.value">
                      {{ select.text }}
                    </option>
                  </template>
                </select>
                <b class="title">*部門{{ id + 1 }}</b>
                <Svg name="arrow_b"></Svg>
              </label>
              <span v-show="errors.departmentId && fakeYap" class="remind_text">
                {{ errors.departmentId }}
              </span>
            </div>
          </template>
          <!-- <div class="select_box" v-show="companyIdModel && departmentList[0].length != 0"
            :class="{ type_red: errors.departmentAModel }">
            <label class="select_main">
              <Field v-model="departmentAModel" required name="departmentAModel" as="select">
                <option value="" selected disabled>請選擇</option>
                <option value="none" selected>無</option>
                <template v-for="(item, id) in departmentList[0]" :key="id">
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </Field>
              <b class="title">*部門-1</b>
              <Svg name="arrow_b"></Svg>
            </label>
            <span v-show="errors.departmentAModel" class="remind_text">
              {{ errors.departmentAModel }}
            </span>
          </div>
          <div class="select_box" v-show="companyIdModel && departmentList[1].length != 0"
            :class="{ type_red: errors.departmentBModel }">
            <label class="select_main">
              <Field required v-model="departmentBModel" name="departmentBModel" as="select">
                <option value="" selected disabled>請選擇</option>
                <option value="none" selected>無</option>
                <template v-for="(item, id) in departmentList[1]" :key="id">
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </Field>
              <b class="title">*部門-2</b>
              <Svg name="arrow_b"></Svg>
            </label>
            <span v-show="errors.departmentBModel" class="remind_text">
              {{ errors.departmentBModel }}
            </span>
          </div>
          <div class="select_box" v-show="companyIdModel && departmentList[2].length != 0"
            :class="{ type_red: errors.departmentCModel }">
            <label class="select_main">
              <Field required v-model="departmentCModel" name="departmentCModel" as="select">
                <option value="" selected disabled>請選擇</option>
                <option value="none" selected>無</option>
                <template v-for="(item, id) in departmentList[2]" :key="id">
                  <option :value="item.value">{{ item.text }}</option>
                </template>
              </Field>
              <b class="title">*部門-3</b>
              <Svg name="arrow_b"></Svg>
            </label>
            <span v-show="errors.departmentCModel" class="remind_text">
              {{ errors.departmentCModel }}
            </span>
          </div> -->
        </div>
        <div class="department_box">
          <div class="text_box" :class="{ type_red: errors.jobTitle }">
            <label class="text_main">
              <Field
                type="text"
                required
                v-model.trim="store.putData.jobTitle"
                name="jobTitle"
              />
              <b class="title">*職稱</b>
            </label>
            <span v-show="errors.jobTitle" class="remind_text">
              {{ errors.jobTitle }}
            </span>
          </div>
          <div class="text_box" :class="{ type_red: errors.employeeCode }">
            <label class="text_main">
              <Field
                type="text"
                required
                v-model.trim="store.putData.employeeCode"
                name="employeeCode"
              />
              <b class="title">*員編</b>
            </label>
            <span v-show="errors.employeeCode" class="remind_text">
              {{ errors.employeeCode }}
            </span>
          </div>
        </div>
        <div
          class="text_box has_icon date"
          :class="{ type_red: errors.startDate }"
          v-show="companyIdModel"
        >
          <label class="text_main">
            <Field
              type="date"
              v-slot="{ field }"
              name="startDate"
              v-model="store.putData.startDate"
            >
              <Datepicker
                class="date_picker_fit"
                :class="{ haveVal: store.putData.startDate }"
                week-start="0"
                locale="zh-TW"
                hideOffsetDates
                autoApply
                showNowButton
                nowButtonLabel="TODAY"
                :clearable="true"
                :enableTimePicker="false"
                :format="format"
                v-model="store.putData.startDate"
                v-bind="field"
              >
                <template #input-icon>
                  <Svg name="date"></Svg>
                </template>
              </Datepicker>
            </Field>
            <b class="title" :class="{ focus: store.putData.startDate }"
              >*到職日</b
            >
          </label>
          <span class="remind_text" v-show="errors.startDate">
            {{ errors.startDate }}
          </span>
        </div>
        <div class="text_box has_icon date" v-show="companyIdModel">
          <label class="text_main">
            <Datepicker
              class="date_picker_fit"
              :class="{ haveVal: store.putData.endDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="store.putData.endDate"
            >
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: store.putData.endDate }"
              >離職日</b
            >
          </label>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div
          class="text_box has_icon date"
          :class="{ type_red: errors.employeeBirthday }"
          v-show="companyIdModel"
        >
          <label class="text_main">
            <Field
              type="date"
              v-slot="{ field }"
              name="employeeBirthday"
              v-model="store.putData.employeeBirthday"
            >
              <Datepicker
                class="date_picker_fit"
                :class="{ haveVal: store.putData.employeeBirthday }"
                week-start="0"
                locale="zh-TW"
                hideOffsetDates
                autoApply
                showNowButton
                nowButtonLabel="TODAY"
                :clearable="true"
                :enableTimePicker="false"
                :format="format"
                v-model="store.putData.employeeBirthday"
                v-bind="field"
                :maxDate="new Date()"
              >
                <template #input-icon>
                  <Svg name="date"></Svg>
                </template>
              </Datepicker>
            </Field>
            <b class="title" :class="{ focus: store.putData.employeeBirthday }"
              >*生日</b
            >
          </label>
          <span class="remind_text" v-show="errors.employeeBirthday">
            {{ errors.employeeBirthday }}
          </span>
        </div>
        <div class="radio_box" :class="{ type_red: errors.gender }">
          <b class="title">*性別</b>
          <div class="radio_main">
            <label>
              <Field
                type="radio"
                value="M"
                name="gender"
                required
                v-model="store.putData.gender"
              />
              <b></b>
              男
            </label>
            <label>
              <Field
                type="radio"
                value="F"
                name="gender"
                required
                v-model="store.putData.gender"
              />
              <b></b>
              女
            </label>
            <span v-show="errors.gender" class="remind_text">
              {{ errors.gender }}
            </span>
          </div>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeePhone }">
          <label class="text_main">
            <Field
              type="text"
              required
              v-model.trim="store.putData.employeePhone"
              name="employeePhone"
            />
            <b class="title">*公司電話</b>
          </label>
          <span v-show="errors.employeePhone" class="remind_text">
            {{ errors.employeePhone }}
          </span>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeeCellphone }">
          <label class="text_main">
            <Field
              type="text"
              required
              v-model.trim="store.putData.employeeCellphone"
              name="employeeCellphone"
            />
            <b class="title">*手機</b>
          </label>
          <span v-show="errors.employeeCellphone" class="remind_text">
            {{ errors.employeeCellphone }}
          </span>
        </div>
        <div class="text_box full" :class="{ type_red: errors.employeeEmail }">
          <label class="text_main">
            <Field
              name="employeeEmail"
              type="email"
              required
              v-model.trim="store.putData.employeeEmail"
            />
            <b class="title">*E-mail</b>
          </label>
          <span v-show="errors.employeeEmail" class="remind_text">
            {{ errors.employeeEmail }}
          </span>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="label_form">
        <div class="text_box" :class="{ type_red: errors.employeeAccount }">
          <label class="text_main">
            <Field
              type="text"
              required
              v-model.trim="store.putData.employeeAccount"
              name="employeeAccount"
            />
            <b class="title">*帳號</b>
          </label>
          <span v-show="errors.employeeAccount" class="remind_text">
            {{ errors.employeeAccount }}
          </span>
        </div>
        <div class="select_box" :class="{ type_red: errors.permissionId }">
          <label class="select_main">
            <Field
              required
              name="permissionId"
              v-model="store.putData.permissionId"
              as="select"
              @change="checkPermissionEvent"
            >
              <option value="" selected disabled>請選擇</option>
              <template v-for="(item, id) in dropdownPermission" :key="id">
                <option :value="item.value">
                  {{ item.text }}
                </option>
              </template>
            </Field>
            <b class="title">*權限群組</b>
            <Svg name="arrow_b"></Svg>
          </label>
          <span v-show="errors.permissionId" class="remind_text">
            {{ errors.permissionId }}
          </span>
        </div>
        <div
          v-if="dropdownFlowRole.length > 0"
          class="select_box multiple_box flow_role"
          :class="{
            focus: multipleValue.length > 0,
            multiple_focus: multipleValue.length <= 0,
          }"
        >
          <label class="select_main">
            <select
              required
              class="multiple_select"
              @click="clearSelect($event)"
              @change="multipleEvent($event)"
            >
              <option value="" selected disabled>請選擇</option>
              <template v-for="(item, id) in dropdownFlowRole" :key="id">
                <option :value="item.value" :data-text="item.text">
                  {{ item.text }}
                </option>
              </template>
            </select>
            <b class="title">簽核角色 - 可複選</b>
            <Svg name="arrow_b"></Svg>
            <div class="multiple">
              <p v-for="(multiple, id) in multiples" :key="id">
                {{ multiple }}
                <a
                  href="javascript:;"
                  class="close"
                  @click="removeMultiples(id)"
                >
                  <Svg name="close"></Svg>
                </a>
              </p>
            </div>
          </label>
        </div>
        <div class="radio_box" :class="{ type_red: errors.stringIsFreeClock }">
          <b class="title">*免打卡</b>
          <div class="radio_main">
            <label>
              <Field
                @click="isFreeClockSwitch = true"
                type="radio"
                name="stringIsFreeClock"
                value="true"
                v-model="stringIsFreeClock"
                required
              />
              <b></b>
              是
            </label>
            <label>
              <Field
                @click="isFreeClockSwitch = true"
                type="radio"
                name="stringIsFreeClock"
                value="false"
                v-model="stringIsFreeClock"
                required
              />
              <b></b>
              否
            </label>
            <span v-show="errors.stringIsFreeClock" class="remind_text">
              {{ errors.stringIsFreeClock }}
            </span>
          </div>
        </div>
      </div>
      <p class="moses_line"></p>
      <div class="normal_form">
        <div class="file_area c3">
          <div class="file_out">
            <div
              class="file_box"
              :class="{ warnStyle: fileTypeStopA || fileSizeStopA || fileDisA }"
            >
              <div class="file_main">
                <p class="name">
                  *Offer Letter
                  <b
                    @click="clearFiles($event, 'fileA')"
                    v-if="
                      store.putData.offerLetterFile.baseString ||
                      storeGet?.offerLetterFile
                    "
                    ><Svg name="close"></Svg>
                  </b>
                </p>
                <div>
                  <label>
                    <input
                      name="fileA"
                      type="file"
                      accept=".jpg, .jpeg, .png, .pdf"
                      @change="addFile($event, 'fileA')"
                    />
                    <template
                      v-if="
                        storeGet?.offerLetterFile == '' &&
                        store.putData.offerLetterFile?.baseString == ''
                      "
                      >請選擇檔案</template
                    >
                    <!-- 一開始的資料 -->
                    <a
                      :href="storeGet?.offerLetterFile"
                      target="_blank"
                      class="useImg"
                      v-if="storeGet?.offerLetterFile && storeGetFilaA != 'pdf'"
                    >
                      <img :src="storeGet?.offerLetterFile" />
                    </a>
                    <a
                      :href="storeGet?.offerLetterFile"
                      target="_blank"
                      class="usePdf"
                      v-if="storeGet?.offerLetterFile && storeGetFilaA == 'pdf'"
                    >
                      <img src="@/assets/img/icon/ic_pdf.svg" />
                      {{ fileName }}
                    </a>
                    <!-- 重新上傳 -->
                    <a
                      @click="
                        showImgEvent(store.putData.offerLetterFile.baseString)
                      "
                      href="javascript:;"
                      target="_blank"
                      class="useImg"
                      v-if="
                        store.putData.offerLetterFile?.baseString &&
                        store.putData.offerLetterFile.fileExtension != 'pdf'
                      "
                    >
                      <img :src="store.putData.offerLetterFile?.baseString" />
                    </a>
                    <a
                      :href="pdfUrl"
                      target="_blank"
                      class="usePdf"
                      v-if="
                        store.putData.offerLetterFile?.baseString &&
                        store.putData.offerLetterFile.fileExtension == 'pdf'
                      "
                    >
                      <img src="@/assets/img/icon/ic_pdf.svg" />
                      {{ fileName }}
                    </a>
                  </label>
                </div>
              </div>
            </div>
            <p class="warnText">
              <template v-if="fileTypeStopA"
                >檔案格式只接受.jpg, .jpeg, .png, .gif</template
              >
              <template v-if="fileSizeStopA">檔案需小於 3MB</template>
              <template v-if="fileDisA">請上傳檔案</template>
            </p>
            <p class="remindText">
              檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, pdf。
            </p>
          </div>
          <div class="file_out">
            <div
              class="file_box"
              :class="{ warnStyle: fileTypeStopB || fileSizeStopB || fileDisB }"
            >
              <div class="file_main">
                <p class="name">
                  *身分證-正面<b
                    @click="clearFiles($event, 'fileB')"
                    v-if="
                      store.putData.identityFrontFile.baseString ||
                      storeGet?.identityFrontFile
                    "
                  >
                    <Svg name="close"></Svg>
                  </b>
                </p>
                <div>
                  <label>
                    <input
                      name="fileB"
                      type="file"
                      accept="image/jpg, image/jpeg, image/png"
                      @change="addFile($event, 'fileB')"
                    />
                    <template
                      v-if="
                        storeGet?.identityFrontFile == '' &&
                        store.putData?.identityFrontFile?.baseString == ''
                      "
                      >請選擇檔案</template
                    >
                    <!-- 一開始的資料 -->
                    <a
                      :href="storeGet?.identityFrontFile"
                      target="_blank"
                      class="useImg"
                      v-if="storeGet?.identityFrontFile"
                    >
                      <img :src="storeGet?.identityFrontFile" />
                    </a>
                    <!-- 重新上傳 -->
                    <a
                      @click="
                        showImgEvent(store.putData.identityFrontFile.baseString)
                      "
                      href="javascript:;"
                      target="_blank"
                      class="useImg"
                      v-if="store.putData.identityFrontFile?.baseString"
                    >
                      <img :src="store.putData.identityFrontFile?.baseString" />
                    </a>
                  </label>
                </div>
              </div>
            </div>
            <p class="warnText">
              <template v-if="fileTypeStopB"
                >檔案格式只接受.jpg, .jpeg, .png, .gif</template
              >
              <template v-if="fileSizeStopB">檔案需小於 3MB</template>
              <template v-if="fileDisB">請上傳檔案</template>
            </p>
            <p class="remindText">
              檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif。
            </p>
          </div>
          <div class="file_out">
            <div
              class="file_box"
              :class="{ warnStyle: fileTypeStopC || fileSizeStopC || fileDisC }"
            >
              <div class="file_main">
                <p class="name">
                  *身分證-反面<b
                    @click="clearFiles($event, 'fileC')"
                    v-if="
                      store.putData.identityBackFile.baseString ||
                      storeGet?.identityBackFile
                    "
                  >
                    <Svg name="close"></Svg>
                  </b>
                </p>
                <div>
                  <label>
                    <input
                      name="fileC"
                      type="file"
                      accept="image/jpg, image/jpeg, image/png"
                      @change="addFile($event, 'fileC')"
                    />
                    <template
                      v-if="
                        storeGet?.identityBackFile == '' &&
                        store.putData.identityBackFile?.baseString == ''
                      "
                      >請選擇檔案</template
                    >
                    <!-- 一開始的資料 -->
                    <a
                      :href="storeGet?.identityBackFile"
                      target="_blank"
                      class="useImg"
                      v-if="storeGet?.identityBackFile"
                    >
                      <img :src="storeGet?.identityBackFile" />
                    </a>
                    <!-- 重新上傳 -->
                    <a
                      @click="
                        showImgEvent(store.putData.identityBackFile.baseString)
                      "
                      href="javascript:;"
                      target="_blank"
                      class="useImg"
                      v-if="store.putData.identityBackFile?.baseString"
                    >
                      <img :src="store.putData.identityBackFile?.baseString" />
                    </a>
                  </label>
                </div>
              </div>
            </div>
            <p class="warnText">
              <template v-if="fileTypeStopC"
                >檔案格式只接受.jpg, .jpeg, .png, .gif</template
              >
              <template v-if="fileSizeStopC">檔案需小於 3MB</template>
              <template v-if="fileDisC">請上傳檔案</template>
            </p>
            <p class="remindText">
              檔案大小限制 3MB。<br />僅可上傳jpg, jpeg, png, gif。
            </p>
          </div>
        </div>
      </div>
    </Form>
    <div
      class="btn_box jcc"
      :class="routeLimit_SalarySetting?.isCreate ? 'four' : 'three'"
    >
      <button
        v-if="routeLimit_SalarySetting?.isCreate"
        type="submit"
        form="employeeForm"
        class="btn yellow img_w16 l_size"
        @click="toSalarySetting = true"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔後，前往薪資管理
      </button>
      <button
        type="submit"
        form="employeeForm"
        class="btn yellow img_w16 l_size"
      >
        <img src="@/assets/img/icon/save.svg" />
        {{ store.resultEmployee?.info?.isApprove ? "存檔" : "重新送審" }}
      </button>
      <button class="btn gray l_size" @click="restoreData">
        <img src="@/assets/img/icon/restore.svg" />
        重設
      </button>
      <router-link to="/EmployeeList" class="btn gray l_size">
        <img src="@/assets/img/icon/turn-back.svg" />
        返回列表
      </router-link>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import Datepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import UserInformation from "@/components/UserInformation.vue";
import Svg from "@/components/ShowSvg.vue";
import FileView from "@/components/FileView.vue";
import { useStoreEmployee } from "@/store/employee";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreEmployeeFlowRole } from "@/store/employeeFlowRole";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import { getBase64, getFile, routeInfo } from "@/assets/js/common.js";
import LightBox from "@/components/LightBox.vue";
import { routeRefresh } from "@/assets/js/common";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
    FileView,
    Datepicker,
    Form,
    Field,
    DepartmentSelect,
    LightBox,
  },
  setup(props) {
    // 按鈕權限
    const routeLimit_SalarySetting = computed(() =>
      routeInfo.value.find((item) => item.menuName === "SalaryList")
    );

    // 眼睛開關
    let eyesOpen = ref(true);

    /* ======== 0418檔案上傳相關 ========= */
    const fileA = ref("選擇檔案");
    const fileB = ref("選擇檔案");
    const fileC = ref("選擇檔案");
    const fileUrl = ref("");
    const fileName = ref("");
    const fileTypeStopA = ref(false);
    const fileSizeStopA = ref(false);
    const fileDisA = ref(false);
    const fileTypeStopB = ref(false);
    const fileSizeStopB = ref(false);
    const fileDisB = ref(false);
    const fileTypeStopC = ref(false);
    const fileSizeStopC = ref(false);
    const fileDisC = ref(false);
    const pdfUrl = ref("");

    const addFile = async (e, name) => {
      const fileLimit = ["image/jpg", "image/jpeg", "image/png"];
      const fileLimitOfferLetter = [
        "image/jpg",
        "image/jpeg",
        "image/png",
        "application/pdf",
      ];
      const file = e.target?.files[0];
      const fileType = file?.name.split(".")[file?.name.split(".").length - 1];
      const fileSize = file?.size;

      if (name == "fileA") {
        if (!fileLimitOfferLetter.includes(file?.type)) {
          fileTypeStopA.value = true;
          fileSizeStopA.value = false;
          fileDisA.value = false;
          return;
        } else if (fileSize > 1024 * 1024 * 3) {
          fileSizeStopA.value = true;
          fileTypeStopA.value = false;
          fileDisA.value = false;
          return;
        } else {
          fileName.value = file?.name;
          fileSizeStopA.value = false;
          fileTypeStopA.value = false;
          fileDisA.value = false;
          store.putData.offerLetterFile.baseString = await getBase64(file);
          store.putData.offerLetterFile.fileExtension = fileType;
          pdfUrl.value = window.URL.createObjectURL(file);
          e.target.value = "";
        }
      } else if (name == "fileB") {
        if (!fileLimit.includes(file?.type)) {
          fileTypeStopB.value = true;
          fileSizeStopB.value = false;
          fileDisB.value = false;
          return;
        } else if (fileSize > 1024 * 1024 * 3) {
          fileSizeStopB.value = true;
          fileTypeStopB.value = false;
          fileDisB.value = false;
          return;
        } else {
          fileSizeStopB.value = false;
          fileTypeStopB.value = false;
          fileDisB.value = false;
          store.putData.identityFrontFile.baseString = await getBase64(file);
          store.putData.identityFrontFile.fileExtension = fileType;
          e.target.value = "";
        }
      } else if (name == "fileC") {
        if (!fileLimit.includes(file?.type)) {
          fileTypeStopC.value = true;
          fileSizeStopC.value = false;
          fileDisC.value = false;
          return;
        } else if (fileSize > 1024 * 1024 * 3) {
          fileSizeStopC.value = true;
          fileTypeStopC.value = false;
          fileDisC.value = false;
          return;
        } else {
          fileSizeStopC.value = false;
          fileTypeStopC.value = false;
          fileDisC.value = false;
          store.putData.identityBackFile.baseString = await getBase64(file);
          store.putData.identityBackFile.fileExtension = fileType;
          e.target.value = "";
        }
      }
    };

    const clearFiles = (e, name) => {
      if (name == "fileA") {
        storeGet.value.offerLetterFile = "";
        store.putData.offerLetterFile.baseString = "";
        store.putData.offerLetterFile.fileExtension = "";
      } else if (name == "fileB") {
        storeGet.value.identityFrontFile = "";
        store.putData.identityFrontFile.baseString = "";
        store.putData.identityFrontFile.fileExtension = "";
      } else if (name == "fileC") {
        storeGet.value.identityBackFile = "";
        store.putData.identityBackFile.baseString = "";
        store.putData.identityBackFile.fileExtension = "";
      }
    };

    /* ======== 簽核進度相關 ========= */

    const radioFlow = (e, id) => {
      // 選擇"駁回"選項後打開輸入框
      if (e.target.value == "off") fakeData.value[id].textReason = "";
      fakeData.value[id].radioFlow = e.target.value == "off" ? true : false;
    };

    const saveData = () => {
      // 儲存資料
      const editDom = document.querySelector(".edit");
      const editId = editDom.getAttribute("data-id");
      fakeData.value[editId].flow = fakeData.value[editId].radioFlow
        ? "同意"
        : "駁回";
      fakeData.value[editId].reason = false;
      if (
        fakeData.value[editId].radioFlow === false &&
        fakeData.value[editId].textReason.trim() === ""
      )
        fakeData.value[editId].textReason = "無";
    };

    /* ======== datepicker相關 ========= */

    let startDate = ref(null);
    let endDate = ref(null);
    let employeeBirthday = ref(null);

    const format = (date) => {
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      return `${year}/${month}/${day}`;
    };

    /* ======== 複選選單相關 ========= */

    const multiples = ref([]);

    const multipleEvent = (e) => {
      if (e.target.value === "") {
        return;
      }
      multipleValue.value.push(parseInt(e.target.value));
      multiples.value.push(
        document
          .querySelectorAll(`.flow_role option[value='${e.target.value}']`)[0]
          .getAttribute("data-text")
      );
      document
        .querySelectorAll(`.flow_role option[value='${e.target.value}']`)[0]
        .classList.add("d_real_none");
      store.putData.employeeFlowRoles = multipleValue.value;
    };

    const removeMultiples = (e) => {
      const removeValue = multipleValue.value.splice(e, 1);
      multiples.value.splice(e, 1);
      document
        .querySelectorAll(`.flow_role option[value='${removeValue[0]}']`)[0]
        .classList.remove("d_real_none");
      store.putData.employeeFlowRoles = multipleValue.value;
    };

    /* ======== API與驗證相關 ========= */

    const store = useStoreEmployee();
    const storeGet = ref();
    const storeGetFilaA = ref();
    const storeDropdowns = useStoreDropdowns();
    const storeEmployeeFlowRole = useStoreEmployeeFlowRole();
    const dropdownCompanyList = ref([]);
    const dropdownEmployeeFlowRole = ref([]);
    const dropdownFlowRole = ref([]);
    const dropdownPermission = ref([]);
    const dropdownShiftTypeList = ref([]);
    const route = useRoute();
    const router = useRouter();
    const companyIdModel = ref(null);
    const departmentAModel = ref(null);
    const departmentBModel = ref(null);
    const departmentCModel = ref(null);
    const departmentList = ref([[], [], []]);
    const dropdownClocktimeList = ref([]);
    const dropdownComputeLeaveTypeList = ref([]);
    const remindLightBoxSwitch = ref(false);
    const toSalarySetting = ref(false);
    const routerLink = ref({
      switch: false,
      permission: false,
      departmentPermission: false,
    });
    const leave = ref({
      permission: computed(() =>
        routeInfo.value.find((item) => item.menuName === "EmployeeList")
      ),
      employeeCode: route.params.employeeCode,
    });
    const successLightBoxSwitch = ref(false);
    let stringIsFreeClock = ref("null");
    let isFreeClockSwitch = ref(false);
    let permissionValue = ref("");
    let multipleValue = ref([]);

    onUnmounted(() => {
      // 該事件在跳轉時執行
      const whitelist = [
        "EmployeeList",
        "EmployeeAdd",
        "EmployeeView",
        "EmployeeEdit",
        "EmployeeLeaveList",
      ];
      // 設置白名單，訪問以下的名稱就可以保留搜尋條件
      if (
        whitelist.indexOf(
          router.options.history.state.current.split("/")[1]
        ) === -1
      ) {
        sessionStorage.removeItem("storeData");
        sessionStorage.removeItem("departmentData");
        // 跳轉到非白名單的頁面，移除儲存的搜尋條件
        if (
          router.options.history.state.current.split("/")[1] === "SalarySetting"
        ) {
          sessionStorage.removeItem("storeData");
          sessionStorage.removeItem("storeEmployeeData");
          sessionStorage.removeItem("departmentData");
          sessionStorage.removeItem("isReload");
        }
      }
    });

    onMounted(async () => {
      await initialSet();
      storeGet.value = store.resultEmployee.info;
      storeGetFilaA.value =
        storeGet.value?.offerLetterFile.split(".")[
          storeGet.value?.offerLetterFile.split(".").length - 1
        ];
      fileName.value =
        storeGet.value.offerLetterFile.split("/")[
          storeGet.value.offerLetterFile.split("/").length - 1
        ];
    });

    const initialSet = async (skip) => {
      document.querySelector("body").classList.add("loading");
      if (!skip) {
        store.$reset();
        storeDropdowns.$reset();
        storeEmployeeFlowRole.$reset();
      }

      store.employeeParam.employeeId = parseInt(route.params.employeeCode);
      await store.actionGetEmployeeAsync();

      companyIdModel.value = store.resultEmployee.info.companyId;
      await store.actionGetEmployeePostDataAsync();
      stringIsFreeClock.value = store.putData.isFreeClock.toString();
      isFreeClockSwitch.value = true;

      // await storeDropdowns.actionGetDropdownCompanyAsync();
      // await Promise.all([
      //   callStoreDropdownDepartment(),
      //   callStoreDropdownFlowRole(),
      //   callStoreDropdownPermission(),
      //   await callStoreEmployeeFlowRole(
      //     store.resultEmployee.info.employeeId,
      //     true
      //   ),
      // ]);

      await storeDropdowns.actionGetDropdownCompanyAsync();
      await callStoreDropdownDepartment();
      await callStoreDropdownFlowRole();
      await callStoreEmployeeFlowRole(
        store.resultEmployee.info.employeeId,
        true
      );
      await callStoreDropdownPermission();

      storeDropdowns.dropdownClocktimeParam.companyId =
        companyIdModel.value ?? "";
      await storeDropdowns.actionGetDropdownClocktimeAsync();
      if (storeDropdowns.resultDropdownClocktime.infos.length === 0) {
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "查無上班時段，請先新增";
        routerLink.value.switch = true;
        routerLink.value.permission = routeInfo.value.find(
          (item) => item.menuName === "CheckInList"
        )?.isCreate;
        return;
      }
      dropdownClocktimeList.value =
        storeDropdowns.resultDropdownClocktime.infos;
      await storeDropdowns.actionGetDropdownShiftTypeAsync();
      dropdownShiftTypeList.value =
        storeDropdowns.resultDropdownShiftType.infos;
      await storeDropdowns.actionGetDropdownComputeLeaveTypeAsync();

      dropdownComputeLeaveTypeList.value =
        storeDropdowns.resultComputeLeaveType.infos;

      const getParentIdLoop = (pId) => {
        const target = storeDropdowns.getResultDropdownDepartment.infos.find(
          (item) => item.value === pId
        );
        newTarget = target.parentId;
        return target.value;
      };
      let newTarget;

      for (let i in dropdownDepartmentList.value) {
        if (!dropdownDepartmentList.value[i].length) {
          if (
            dropdownDepartmentList.value[i].value ===
            store.getResultEmployee.info.departmentId
          ) {
            departmentNameSelect.value[i] =
              dropdownDepartmentList.value[i].value;
            break;
          }
        } else {
          for (let j in dropdownDepartmentList.value[i]) {
            if (
              dropdownDepartmentList.value[i][j].value ===
              store.getResultEmployee.info.departmentId
            ) {
              departmentNameSelect.value[i] =
                dropdownDepartmentList.value[i][j].value;
              for (let l = parseInt(i) - 1; l >= 0; l--) {
                departmentNameSelect.value[l] = newTarget
                  ? getParentIdLoop(newTarget)
                  : getParentIdLoop(
                      dropdownDepartmentList.value[i][j].parentId
                    );
              }
              break;
            }
          }
        }
      }
      document.querySelector("body").classList.remove("loading");
    };

    const callStoreDropdownDepartment = async () => {
      document.querySelector("body").classList.add("loading");
      storeDropdowns.dropdownDepartmentParam.companyId = companyIdModel.value;
      await storeDropdowns.actionGetDropdownDepartmentAsync();
      dropdownCompanyList.value = storeDropdowns.resultDropdownCompany.infos;
      document.querySelector("body").classList.remove("loading");
      // departmentList.value = [[], [], []];
      // const getDropdownDepartment =
      //   storeDropdowns.resultDropdownDepartment.infos;
      // let allDropdownDepartmentParentId = [];
      // let result = ref([]);
      // let noneThird = false;

      // if (getDropdownDepartment.length < 1) {
      //   return;
      // }

      // getDropdownDepartment.forEach((e) => {
      //   allDropdownDepartmentParentId.push(e.parentId);
      // });

      // getDropdownDepartment.forEach((e) => {
      //   if (allDropdownDepartmentParentId.indexOf(e.value) > 0) {
      //     result.value.push(e);
      //   } else {
      //     departmentList.value[2].push(e);
      //   }
      // });

      // const checkSecond = () => {
      //   departmentList.value[1] = departmentList.value[2];
      //   departmentList.value[2] = [];
      //   noneThird = true;
      // };

      // if (result.value.length !== 0) {
      //   departmentList.value[0] = [result.value.shift()];
      //   departmentList.value[1] = result.value;
      // }

      // if (departmentList.value[0].length === 0) {
      //   if (departmentList.value[1].length === 0) checkSecond();
      //   departmentList.value[0] = departmentList.value[1];
      //   departmentList.value[1] = [];
      // } else {
      //   if (departmentList.value[1].length === 0) {
      //     checkSecond();
      //   }
      // }

      // if (
      //   store.resultEmployee.info.departmentName ===
      //   [...departmentList.value[0]][0].text
      // ) {
      //   departmentAModel.value = [...departmentList.value[0]][0].value;
      // } else {
      //   departmentAModel.value = "none";
      // }
      // departmentList.value[1].forEach((e) => {
      //   if (e.text === store.resultEmployee.info.departmentName) {
      //     departmentBModel.value = e.value;
      //   }
      // });
      // if (!noneThird) {
      //   departmentList.value[2].forEach((e) => {
      //     if (e.text === store.resultEmployee.info.departmentName) {
      //       departmentCModel.value = e.value;
      //     }
      //   });
      // }
    };

    // watch(departmentAModel, () => {
    //   if (departmentAModel.value === "") {
    //     return;
    //   }
    //   if (departmentAModel.value != "none") {
    //     store.putData.departmentId = departmentAModel.value;
    //     departmentBModel.value = "none";
    //     departmentCModel.value = "none";
    //   }
    // });

    // watch(departmentBModel, () => {
    //   if (departmentBModel.value === "") {
    //     return;
    //   }
    //   if (departmentBModel.value != "none") {
    //     store.putData.departmentId = departmentBModel.value;
    //     departmentAModel.value = "none";
    //     departmentCModel.value = "none";
    //   }
    // });

    // watch(departmentCModel, () => {
    //   if (departmentCModel.value === "") {
    //     return;
    //   }
    //   if (departmentCModel.value != "none") {
    //     store.putData.departmentId = departmentCModel.value;
    //     departmentAModel.value = "none";
    //     departmentBModel.value = "none";
    //   }
    // });

    const callStoreDropdownPermission = async () => {
      document.querySelector("body").classList.add("loading");
      await storeDropdowns.actionGetDropdownPermissionAsync();
      dropdownPermission.value = storeDropdowns.resultDropdownPermission.infos;
      permissionValue.value = store.resultEmployee.info.permissionId;
      document.querySelector("body").classList.remove("loading");
    };

    const callStoreDropdownFlowRole = async () => {
      document.querySelector("body").classList.add("loading");
      await storeDropdowns.actionGetDropdownFlowRoleAsync();
      dropdownFlowRole.value = storeDropdowns.resultDropdownFlowRole.infos;
      document.querySelector("body").classList.remove("loading");
    };

    const callStoreEmployeeFlowRole = async (
      employeeId = "",
      situation = false
    ) => {
      document.querySelector("body").classList.add("loading");
      storeEmployeeFlowRole.employeeFlowRoleParam.employeeId = employeeId;
      await storeEmployeeFlowRole.actionGetEmployeeFlowRoleAsync();
      dropdownEmployeeFlowRole.value = storeEmployeeFlowRole
        .resultEmployeeFlowRole.infos ?? [0];
      multiples.value = [];
      document.querySelectorAll(".flow_role option").forEach((e) => {
        e.selected = false;
        e.classList.remove("d_real_none");
      });

      if (situation) {
        if (storeEmployeeFlowRole.resultEmployeeFlowRole.infos) {
          dropdownFlowRole.value.forEach((e) => {
            storeEmployeeFlowRole.resultEmployeeFlowRole.infos.forEach((f) => {
              if (e.value === f) {
                multipleValue.value.push(f);
                multiples.value.push(
                  document
                    .querySelectorAll(`.flow_role option[value='${f}']`)[0]
                    .getAttribute("data-text")
                );
                document
                  .querySelectorAll(`.flow_role option[value='${f}']`)[0]
                  .classList.add("d_real_none");
              }
            });
          });
        }
      }

      store.putData.employeeFlowRoles = multipleValue.value;
      document.querySelector("body").classList.remove("loading");
    };

    const companyNameChange = async () => {
      document.querySelector("body").classList.add("loading");
      fakeYap.value = true;
      // stringIsFreeClock.value = "null";
      isFreeClockSwitch.value = false;
      // multipleValue.value = [];
      storeDropdowns.dropdownDepartmentParam.companyId =
        companyIdModel.value ?? "";
      // await storeDropdowns.actionGetDropdownDepartmentAsync();
      // await callStoreDropdownDepartment();
      storeDropdowns.dropdownClocktimeParam.companyId =
        companyIdModel.value ?? "";
      await storeDropdowns.actionGetDropdownClocktimeAsync();
      if (storeDropdowns.resultDropdownClocktime.infos.length === 0) {
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "查無上班時段，請先新增";
        routerLink.value.switch = true;
        routerLink.value.permission = routeInfo.value.find(
          (item) => item.menuName === "CheckInList"
        )?.isCreate;
        return;
      }
      dropdownClocktimeList.value =
        storeDropdowns.resultDropdownClocktime.infos;
      await storeDropdowns.actionGetDropdownShiftTypeAsync();
      dropdownShiftTypeList.value =
        storeDropdowns.resultDropdownShiftType.infos;
      await storeDropdowns.actionGetDropdownComputeLeaveTypeAsync();
      dropdownComputeLeaveTypeList.value =
        storeDropdowns.resultComputeLeaveType.infos;
      store.putData.clocktimeId = null;
      departmentNameSelect.value = [null];
      store.putData.departmentId = null;
      document.querySelector("body").classList.remove("loading");
      // if (companyIdModel.value !== store.resultEmployee.info.companyId) {
      //   await callStoreEmployeeFlowRole(
      //     store.resultEmployee.info.employeeId,
      //     false
      //   );
      //   if (departmentAModel.value !== null) {
      //     departmentAModel.value = "none";
      //   }
      //   if (departmentBModel.value !== null) {
      //     departmentBModel.value = "none";
      //   }
      //   if (departmentCModel.value !== null) {
      //     departmentCModel.value = "none";
      //   }
      //   store.putData.permissionId = null;
      // } else {
      //   await callStoreEmployeeFlowRole(
      //     store.resultEmployee.info.employeeId,
      //     true
      //   );
      //   store.putData.permissionId = store.resultEmployee.info.permissionId;
      //   if (store.putData.isFreeClock) {
      //     stringIsFreeClock.value = store.putData.isFreeClock.toString();
      //     isFreeClockSwitch.value = true;
      //   }
      // }
    };

    const saveEmployeeEdit = async () => {
      /* ======== 0418檔案上傳驗證 ========= */
      const storeFilaA = ref(store.putData.offerLetterFile.baseString);
      const storeFilaB = ref(store.putData.identityFrontFile.baseString);
      const storeFilaC = ref(store.putData.identityBackFile.baseString);
      if (storeFilaA.value == "") {
        fileDisA.value = true;
      }
      if (storeFilaB.value == "") {
        fileDisB.value = true;
      }
      if (storeFilaC.value == "") {
        fileDisC.value = true;
      }
      if (
        storeFilaA.value == "" ||
        storeFilaB.value == "" ||
        storeFilaC.value == ""
      ) {
        return;
      }

      if (store.putData.offerLetterFile.baseString == null) {
        store.putData.offerLetterFile = null;
      }

      if (store.putData.identityFrontFile.baseString == null) {
        store.putData.identityFrontFile = null;
      }

      if (store.putData.identityBackFile.baseString == null) {
        store.putData.identityBackFile = null;
      }

      document.querySelector("body").classList.add("loading");
      if (
        store.putData.employeeBirthday &&
        store.putData.employeeBirthday.toString().length > 10
      ) {
        store.putData.employeeBirthday = format(store.putData.employeeBirthday);
      }
      if (
        store.putData.endDate &&
        store.putData.endDate.toString().length > 10
      ) {
        store.putData.endDate = format(store.putData.endDate);
      }
      if (
        store.putData.startDate &&
        store.putData.startDate.toString().length > 10
      ) {
        store.putData.startDate = format(store.putData.startDate);
      }
      if (stringIsFreeClock.value) {
        if (stringIsFreeClock.value === "true") {
          store.putData.isFreeClock = true;
        } else {
          store.putData.isFreeClock = false;
        }
      }
      if (typeof store.putData.identityBackFile === "string") {
        store.putData.identityBackFile = null;
      }

      if (typeof store.putData.identityFrontFile === "string") {
        store.putData.identityFrontFile = null;
      }

      if (typeof store.putData.offerLetterFile === "string") {
        store.putData.offerLetterFile = null;
      }
      isFreeClockSwitch.value = true;
      await store.actionPutEmployeeAsync();
      document.querySelector("body").classList.remove("loading");
      
      if (store.resultErrorMessage) {
        remindLightBoxSwitch.value = true;
      } else {
        routeRefresh();
        successLightBoxSwitch.value = true;
      }
    };

    const restoreData = async () => {
      // 簽核進度

      const editDom = document.querySelector(".edit");
      const editId = editDom.getAttribute("data-id");
      fakeData.value[editId].flow = "";
      fakeData.value[editId].radioFlow = true;
      fakeData.value[editId].reason = true;
      fakeData.value[editId].textReason = "";

      // 移除已上傳檔案

      // fileA.value = "選擇檔案";
      // fileB.value = "選擇檔案";
      // fileC.value = "選擇檔案";

      // API

      store.$reset();
      await initialSet(true);
      const files = document.querySelectorAll("input[type='file']");
      files.forEach((item) => (item.value = ""));

      // stringIsFreeClock.value = "null";
      // departmentNameSelect.value = [null]
      // store.putData.departmentId = null
      // departmentAModel.value = "";
      // departmentBModel.value = "";
      // departmentCModel.value = "";
    };

    let fakeYap = ref(true);

    const schema = computed(() => {
      return Yup.object().shape({
        clocktime: Yup.mixed().required("此為必填欄位"),
        companyIdModel: Yup.mixed().required("此為必填欄位"),
        shiftType: Yup.mixed().required("此為必填欄位"),
        computeLeaveType: Yup.mixed().required("此為必填欄位"),
        employeeName: Yup.string().required("此為必填欄位"),
        jobTitle: Yup.string().required("此為必填欄位"),
        employeeCode: Yup.string().required("此為必填欄位"),
        employeePhone: Yup.string().required("此為必填欄位"),
        employeeCellphone: Yup.string().required("此為必填欄位"),
        employeeAccount: Yup.string().required("此為必填欄位"),
        gender: Yup.string().required("此為必填欄位"),
        employeeBirthday: Yup.mixed().required("此為必填欄位"),
        startDate: Yup.mixed().required("此為必填欄位"),
        departmentId: Yup.mixed().test("", "此為必填欄位", () =>
          store.putData.departmentId ? true : false
        ),
        // departmentAModel: Yup.mixed().required("此為必填欄位"),
        // departmentBModel: Yup.mixed().required("此為必填欄位"),
        // departmentCModel: Yup.mixed().required("此為必填欄位"),
        permissionId: Yup.mixed().required("此為必填欄位"),
        stringIsFreeClock: Yup.mixed().test("", "此為必填欄位", (value) => {
          if (value === "null" && !isFreeClockSwitch.value) {
            return false;
          } else {
            return true;
          }
        }),
        fileA: Yup.mixed().test("", "此為必填欄位", (value) => {
          if (value === "選擇檔案") {
            return false;
          } else {
            return true;
          }
        }),
        fileB: Yup.mixed().test("", "此為必填欄位", (value) => {
          if (value === "選擇檔案") {
            return false;
          } else {
            return true;
          }
        }),
        fileC: Yup.mixed().test("", "此為必填欄位", (value) => {
          if (value === "選擇檔案") {
            return false;
          } else {
            return true;
          }
        }),
        employeeEmail: Yup.string()
          .required("此為必填欄位")
          .email("電子信箱需要符合格式"),
      });
    });

    const onInvalidSubmit = ({ values, errors, results }) => {
      const target = document.querySelector(".type_red");
      if (target) {
        const height = target.offsetTop - 16;
        window.scroll({
          top: height,
          behavior: "smooth",
        });
      }
    };

    const dropdownDepartmentList = ref([]);
    const departmentNameSelect = ref([null]);

    const getDepartmentTreeData = (data) => {
      if (data.length === 0) {
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "查無部門類別，請先新增";
        routerLink.value.switch = true;
        routerLink.value.departmentPermission = routeInfo.value.find(
          (item) => item.menuName === "DepartmentList"
        )?.isCreate;
        return;
      }
      dropdownDepartmentList.value = data;
      let i = data.length;
      while (i--) i === 0 ? null : departmentNameSelect.value.push(null);
    };

    const departmentEvent = async (selectId) => {
      let nullSwitch;
      for (let i in departmentNameSelect.value) {
        if (nullSwitch) departmentNameSelect.value[i] = null;
        if (parseInt(departmentNameSelect.value[i]) === selectId)
          nullSwitch = true;
        if (departmentNameSelect.value[i] === null) {
          if (parseInt(i) === 0) store.putData.departmentId = null;
          nullSwitch = true;
        } else {
          store.putData.departmentId = parseInt(departmentNameSelect.value[i]);
        }
      }
      fakeYap.value = false;
    };

    const clearSelect = (e) => (e.target.value = null);

    const checkPermissionEvent = (e) => {
      const res = dropdownPermission.value.find(
        (item) => item.value === parseInt(e.target.value)
      );
      if (res.parentId === 0) {
        store.resultErrorMessage = `該權限群組因停用或未選擇簽核功能，因此系統不會生效目前的簽核角色功能`;
        remindLightBoxSwitch.value = true;
      }
    };

    const showImgEvent = (url) => {
      const iframe = window.open();
      iframe.document.open();
      iframe.document.write(
        `<iframe src="${url}" width="100%" height="100%" style="border:none;"></iframe>`
      );
      iframe.document.close();
    };

    return {
      eyesOpen,
      fileUrl,
      fileName,
      startDate,
      endDate,
      employeeBirthday,
      multiples,
      store,
      storeGet,
      storeGetFilaA,
      dropdownCompanyList,
      dropdownEmployeeFlowRole,
      dropdownFlowRole,
      dropdownPermission,
      companyIdModel,
      departmentAModel,
      departmentBModel,
      departmentCModel,
      departmentList,
      permissionValue,
      multipleValue,
      stringIsFreeClock,
      isFreeClockSwitch,
      schema,
      dropdownClocktimeList,
      dropdownShiftTypeList,
      dropdownComputeLeaveTypeList,
      dropdownDepartmentList,
      departmentNameSelect,
      fakeYap,
      remindLightBoxSwitch,
      toSalarySetting,
      routeLimit_SalarySetting,
      routerLink,
      successLightBoxSwitch,
      leave,
      addFile,
      clearFiles,
      radioFlow,
      format,
      multipleEvent,
      removeMultiples,
      saveData,
      restoreData,
      companyNameChange,
      saveEmployeeEdit,
      onInvalidSubmit,
      getDepartmentTreeData,
      departmentEvent,
      clearSelect,
      checkPermissionEvent,
      fileA,
      fileB,
      fileC,
      fileUrl,
      fileName,
      fileTypeStopA,
      fileSizeStopA,
      fileDisA,
      fileTypeStopB,
      fileSizeStopB,
      fileDisB,
      fileTypeStopC,
      fileSizeStopC,
      fileDisC,
      pdfUrl,
      showImgEvent,
    };
  },
};
</script>

<style lang="scss" scoped>
@import "@/assets/scss/parameter";

.flow_table_box {
  margin-bottom: 3.75rem;
  border-radius: 8px;
  text-align: left;
  box-shadow: 0px 0px 15px rgba(#000, 0.1);

  @include rwd1023 {
    margin-bottom: 1.5rem;
  }

  table {
    width: 100%;

    .nowrap {
      word-break: keep-all;
    }

    thead {
      background: $C_GRAY;

      @include rwd1023 {
        display: none;
      }

      tr {
        th {
          color: $C_MAIN_FONT_DEEP;
          font-weight: 500;
          font-size: $F18;
          padding: 1.5rem 2.5rem;
          vertical-align: middle;

          @include rwd1439 {
            padding: 1.5rem 1rem;
          }

          @include rwd1279 {
            padding: 1.5rem 0.75rem;
            font-size: $F17;
          }

          &:first-of-type {
            border-radius: 8px 0 0 0;
          }

          &:last-of-type {
            border-radius: 0 8px 0 0;
          }

          &.status {
            width: 104px;
          }
        }
      }
    }

    tbody {
      tr {
        transition: background 0.15s ease;
        background: #fff;

        @include rwd1023 {
          display: flex;
          flex-direction: column;
          position: relative;
          padding: 1.5rem 1rem;
        }

        @include rwd374 {
          padding: 1.25rem 1rem;
        }

        &:hover {
          background: rgba($C_FOCUS, 0.05);
        }

        &:first-of-type {
          @include rwd1023 {
            border-radius: 8px 8px 0 0;
          }
        }

        &:last-of-type {
          @include rwd1023 {
            overflow: hidden;
            border-radius: 0 0 8px 8px;
          }

          td:first-of-type {
            border-radius: 0 0 0 8px;

            @include rwd1023 {
              overflow: hidden;
              border-radius: 0;
            }

            &::before {
              display: none;

              @include rwd1023 {
                display: block;
              }
            }
          }

          td:last-of-type {
            border-radius: 0 0 8px 0;

            @include rwd1023 {
              border-radius: 0;
            }
          }
        }

        td {
          padding: 1.5rem 2.5rem;
          font-size: $F18;
          font-weight: 500;
          vertical-align: middle;

          @include rwd1439 {
            padding: 1.5rem 1rem;
          }

          @include rwd1279 {
            padding: 1.25rem 0.75rem;
            font-size: $F17;
          }

          @include rwd1023 {
            font-size: $F16;
            padding: 0 0 0 2.75rem;
            display: flex;
            text-align: left;
          }

          @include rwd374 {
            font-size: $F14;
            padding: 0 0 0 2rem;
          }

          &.status {
            width: 104px;
            position: relative;
            z-index: 1;
            text-align: center;

            @include rwd1023 {
              padding: 0;
              width: auto;
              position: absolute;
              left: 1.5rem;
              top: 1.5rem;
              height: 100%;
              order: 1;
            }

            @include rwd374 {
              left: 1rem;
              top: 1.25rem;
            }

            &::before {
              content: "";
              position: absolute;
              height: calc((100% - 14px));
              width: 4px;
              background: #cbcbcb;
              top: calc(50% + 12px);
              left: calc(50%);
              transform: translateX(-50%);
              z-index: -1;

              @include rwd1023 {
                width: 2px;
                top: 16px;
              }
            }

            &.computed {
              &::before {
                background: $C_MAIN_FONT;
              }

              b {
                background: $C_MAIN_FONT;
              }
            }

            &.edit {
              @include rwd1023 {
                left: 1.25rem;
              }

              @include rwd374 {
                left: 0.75rem;
              }

              b {
                background: $C_FOCUS;
                position: relative;
                width: 32px;
                height: 32px;

                &::before {
                  content: "";
                  position: absolute;
                  width: calc(100% - 8px);
                  height: calc(100% - 8px);
                  border-radius: 50%;
                  background: $C_FOCUS;
                  border: #fff 4px solid;
                  top: 4px;
                  left: 4px;
                }

                @include rwd1023 {
                  width: 24px;
                  height: 24px;

                  &::before {
                    width: calc(100% - 6px);
                    height: calc(100% - 6px);
                    border: #fff 3px solid;
                    top: 3px;
                    left: 3px;
                  }
                }
              }
            }

            b {
              display: inline-flex;
              justify-content: center;
              background: #cbcbcb;
              width: 24px;
              height: 24px;
              border-radius: 50%;

              @include rwd1023 {
                width: 16px;
                height: 16px;
              }
            }
          }

          &.flow {
            @include rwd1023 {
              position: absolute;
              top: 1.5rem;
              right: 1rem;
              padding: 0;
            }

            @include rwd374 {
              top: 1.25rem;
              right: 1rem;
            }

            span {
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 0.5rem 0;
              border-radius: 8px;
              font-weight: 500;
              height: 36px;

              @include rwd1023 {
                height: 32px;
                padding: 0.25rem 1rem;
              }
            }

            &.green span {
              background: #d6f1e4;
              color: #047d57;
            }

            &.red span {
              background: #ffe3e0;
              color: #c54757;
            }
          }

          &.radio_flow {
            .radio_box {
              justify-content: center;
            }

            @include rwd1023 {
              margin-top: 1.5rem;
            }
          }

          &.flow_role {
            @include rwd1023 {
              display: none;
            }
          }

          &.workflow_role {
            &::before {
              display: none;

              @include rwd1023 {
                content: attr(data-role);
                display: block;
                margin-right: 0.75rem;
                font-weight: 500;
                font-size: $F16;
              }

              @include rwd374 {
                font-size: $F14;
                margin-right: 0.5rem;
              }
            }
          }

          &.flow_time {
            @include rwd1023 {
              margin-top: 0.5rem;
              margin-right: calc(64px + 0.25rem);
            }
          }

          &.text_reason {
            @include rwd1023 {
              margin-top: 1.5rem;
            }

            .text_box {
              @include rwd1023 {
                width: 100%;
              }

              .text_main {
                input {
                  @include rwd1023 {
                    width: 100%;
                    height: 52px;
                  }
                }

                .title {
                  @include rwd1023 {
                    font-size: $F14;
                  }
                }
              }
            }
          }

          &.reason {
            @include rwd1023 {
              margin-top: 0.5rem;
            }
          }
        }
      }
    }
  }
}
</style>
