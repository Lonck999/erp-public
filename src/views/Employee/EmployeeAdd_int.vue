<template>
  <div class="content_box">
    <UserInformation />
    <DepartmentSelect
      :companyId="companyIdModel"
      @departmentTree="getDepartmentTreeData"
    />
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
        <p>新增成功</p>
        <p v-if="leave.permission?.isUpdate">
          請前往<b class="c_main">給假</b>新增特休的時數及有效區間
        </p>
      </div>
      <div class="btn_box jcc ffc">
        <template v-if="toSalarySetting">
          <router-link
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
        </template>
        <template v-else>
          <router-link
            v-if="leave.permission?.isUpdate"
            :to="{
              name: 'EmployeeLeaveList',
              params: { employeeCode: leave.employeeCode },
            }"
            class="btn yellow l_size long_size"
            @click="successLightBoxSwitch = false"
          >
            前往給假
          </router-link>
          <router-link
            :to="{ name: 'EmployeeList' }"
            class="btn deep l_size long_size"
            @click="successLightBoxSwitch = false"
          >
            返回列表
          </router-link>
        </template>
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
        <div
          class="select_box"
          :class="{ type_red: errors.shiftType }"
          v-show="companyIdModel"
        >
          <label class="select_main">
            <Field
              required
              v-model="store.postData.shiftType"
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
        <div
          class="select_box"
          :class="{ type_red: errors.computeLeaveType }"
          v-show="companyIdModel"
        >
          <label class="select_main">
            <Field
              required
              v-model="store.postData.computeLeaveType"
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
        <!-- <div
          class="text_box"
          :class="{ type_red: errors.transferAccount }"
          v-show="companyIdModel"
        >
          <label class="text_main">
            <Field type="text" required name="transferAccount" />
            <b class="title">*轉帳帳號</b>
          </label>
          <span v-show="errors.transferAccount" class="remind_text">
            {{ errors.transferAccount }}
          </span>
        </div> -->
        <div
          class="select_box full"
          v-show="companyIdModel"
          :class="{ type_red: errors.clocktime }"
        >
          <label class="select_main">
            <Field
              required
              v-model="store.postData.clocktimeId"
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
        <div
          class="text_box"
          v-show="companyIdModel"
          :class="{ type_red: errors.employeeName }"
        >
          <label class="text_main">
            <Field
              type="text"
              required
              v-model.trim="store.postData.employeeName"
              name="employeeName"
            />
            <b class="title">*姓名</b>
          </label>
          <span v-show="errors.employeeName" class="remind_text">
            {{ errors.employeeName }}
          </span>
        </div>
        <div class="text_box" v-show="companyIdModel">
          <label class="text_main">
            <input
              required
              type="text"
              v-model.trim="store.postData.employeeEnglishName"
            />
            <b class="title">英文姓名</b>
          </label>
        </div>
      </div>
      <p class="moses_line" v-show="companyIdModel"></p>
      <div class="label_form" v-show="companyIdModel">
        <div class="department_box">
          <template v-for="(select, id) in dropdownDepartmentList" :key="id">
            <div
              class="select_box"
              :class="{
                type_red: errors.departmentId && !fakeYap,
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
              <span
                v-show="errors.departmentId && !fakeYap"
                class="remind_text"
              >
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
          <div
            class="text_box"
            v-show="companyIdModel"
            :class="{ type_red: errors.jobTitle }"
          >
            <label class="text_main">
              <Field
                type="text"
                required
                v-model.trim="store.postData.jobTitle"
                name="jobTitle"
              />
              <b class="title">*職稱</b>
            </label>
            <span v-show="errors.jobTitle" class="remind_text">
              {{ errors.jobTitle }}
            </span>
          </div>
          <div
            class="text_box"
            v-show="companyIdModel"
            :class="{ type_red: errors.employeeCode }"
          >
            <label class="text_main">
              <Field
                type="text"
                required
                v-model.trim="store.postData.employeeCode"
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
              v-model="store.postData.startDate"
            >
              <Datepicker
                class="date_picker_fit"
                :class="{ haveVal: store.postData.startDate }"
                week-start="0"
                locale="zh-TW"
                hideOffsetDates
                autoApply
                showNowButton
                nowButtonLabel="TODAY"
                :clearable="true"
                :enableTimePicker="false"
                :format="format"
                v-model="store.postData.startDate"
                v-bind="field"
              >
                <template #input-icon>
                  <Svg name="date"></Svg>
                </template>
              </Datepicker>
            </Field>
            <b class="title" :class="{ focus: store.postData.startDate }"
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
              :class="{ haveVal: store.postData.endDate }"
              week-start="0"
              locale="zh-TW"
              hideOffsetDates
              autoApply
              showNowButton
              nowButtonLabel="TODAY"
              :clearable="true"
              :enableTimePicker="false"
              :format="format"
              v-model="store.postData.endDate"
            >
              <template #input-icon>
                <Svg name="date"></Svg>
              </template>
            </Datepicker>
            <b class="title" :class="{ focus: store.postData.endDate }"
              >離職日</b
            >
          </label>
        </div>
      </div>
      <p class="moses_line" v-show="companyIdModel"></p>
      <div class="label_form" v-show="companyIdModel">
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
              v-model="store.postData.employeeBirthday"
            >
              <Datepicker
                class="date_picker_fit"
                :class="{ haveVal: store.postData.employeeBirthday }"
                week-start="0"
                locale="zh-TW"
                hideOffsetDates
                autoApply
                showNowButton
                nowButtonLabel="TODAY"
                :clearable="true"
                :enableTimePicker="false"
                :format="format"
                v-model="store.postData.employeeBirthday"
                v-bind="field"
                :maxDate="new Date()"
              >
                <template #input-icon>
                  <Svg name="date"></Svg>
                </template>
              </Datepicker>
            </Field>
            <b class="title" :class="{ focus: store.postData.employeeBirthday }"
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
                v-model="store.postData.gender"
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
                v-model="store.postData.gender"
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
              v-model.trim="store.postData.employeePhone"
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
              v-model.trim="store.postData.employeeCellphone"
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
              v-model.trim="store.postData.employeeEmail"
            />
            <b class="title">*E-mail</b>
          </label>
          <span v-show="errors.employeeEmail" class="remind_text">
            {{ errors.employeeEmail }}
          </span>
        </div>
      </div>
      <p class="moses_line" v-show="companyIdModel"></p>
      <div class="label_form" v-show="companyIdModel">
        <div class="text_box" :class="{ type_red: errors.employeeAccount }">
          <label class="text_main">
            <Field
              type="text"
              required
              v-model.trim="store.postData.employeeAccount"
              name="employeeAccount"
            />
            <b class="title">*帳號</b>
          </label>
          <span v-show="errors.employeeAccount" class="remind_text">
            {{ errors.employeeAccount }}
          </span>
        </div>
        <div class="text_box" :class="{ type_red: errors.employeePin }">
          <label class="text_main">
            <Field
              type="text"
              required
              v-model.trim="store.postData.employeePin"
              name="employeePin"
            />
            <b class="title">*密碼</b>
          </label>
          <span v-show="errors.employeePin" class="remind_text">
            {{ errors.employeePin }}
          </span>
        </div>
        <div class="select_box" :class="{ type_red: errors.permissionId }">
          <label class="select_main">
            <Field
              required
              name="permissionId"
              v-model="store.postData.permissionId"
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
              @change="multipleEvent($event)"
              @click="clearSelect($event)"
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
      <p class="moses_line" v-show="companyIdModel"></p>
      <div class="normal_form" v-show="companyIdModel">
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
                    v-if="store.postData.offerLetterFile.baseString"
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
                    <template v-if="!store.postData.offerLetterFile.baseString"
                      >請選擇檔案</template
                    >
                    <a
                      :href="store.postData.offerLetterFile.baseString"
                      @click="
                        showImgEvent(store.postData.offerLetterFile.baseString)
                      "
                      href="javascript:;"
                      target="_blank"
                      class="useImg"
                      v-if="
                        store.postData.offerLetterFile.baseString &&
                        store.postData.offerLetterFile.fileExtension != 'pdf'
                      "
                    >
                      <img :src="store.postData.offerLetterFile.baseString" />
                    </a>
                    <a
                      :href="pdfUrl"
                      target="_blank"
                      class="usePdf"
                      v-if="
                        store.postData.offerLetterFile.baseString &&
                        store.postData.offerLetterFile.fileExtension == 'pdf'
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
                    v-if="store.postData.identityFrontFile.baseString"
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
                      v-if="!store.postData.identityFrontFile.baseString"
                      >請選擇檔案</template
                    >
                    <a
                      @click="
                        showImgEvent(
                          store.postData.identityFrontFile.baseString
                        )
                      "
                      href="javascript:;"
                      target="_blank"
                      class="useImg"
                      v-else
                    >
                      <img :src="store.postData.identityFrontFile.baseString" />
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
                    v-if="store.postData.identityBackFile.baseString"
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
                    <template v-if="!store.postData.identityBackFile.baseString"
                      >請選擇檔案</template
                    >
                    <a
                      @click="
                        showImgEvent(store.postData.identityBackFile.baseString)
                      "
                      href="javascript:;"
                      target="_blank"
                      class="useImg"
                      v-else
                    >
                      <img :src="store.postData.identityBackFile.baseString" />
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
      :class="routeLimit_SalarySetting?.isCreate ? 'three' : 'two'"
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
        @click="firstChangeEvent"
      >
        <img src="@/assets/img/icon/save.svg" />
        存檔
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
import { useStoreEmployee } from "@/store/employee";
import { useStoreDropdowns } from "@/store/dropdowns";
import { useStoreEmployeeFlowRole } from "@/store/employeeFlowRole";
import { Form, Field } from "vee-validate";
import * as Yup from "yup";
import DepartmentSelect from "@/components/GetDepartmentData.vue";
import { getBase64, getFile, routeInfo } from "@/assets/js/common.js";
import LightBox from "@/components/LightBox.vue";

export default {
  props: {
    title: String,
  },
  components: {
    UserInformation,
    Svg,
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
          store.postData.offerLetterFile.baseString = await getBase64(file);
          store.postData.offerLetterFile.fileExtension = fileType;
          // pdfUrl.value = getFile(store.postData.offerLetterFile.baseString)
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
          store.postData.identityFrontFile.baseString = await getBase64(file);
          store.postData.identityFrontFile.fileExtension = fileType;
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
          store.postData.identityBackFile.baseString = await getBase64(file);
          store.postData.identityBackFile.fileExtension = fileType;
          e.target.value = "";
        }
      }
    };

    const clearFiles = (e, name) => {
      if (name == "fileA") {
        store.postData.offerLetterFile.baseString = "";
        store.postData.offerLetterFile.fileExtension = "";
      } else if (name == "fileB") {
        store.postData.identityFrontFile.baseString = "";
        store.postData.identityFrontFile.fileExtension = "";
      } else if (name == "fileC") {
        store.postData.identityBackFile.baseString = "";
        store.postData.identityBackFile.fileExtension = "";
      }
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
      store.postData.employeeFlowRoles = multipleValue.value;
    };

    const removeMultiples = (e) => {
      const removeValue = multipleValue.value.splice(e, 1);
      multiples.value.splice(e, 1);
      document
        .querySelectorAll(`.flow_role option[value='${removeValue[0]}']`)[0]
        .classList.remove("d_real_none");
      store.postData.employeeFlowRoles = multipleValue.value;
    };

    /* ======== API與驗證相關 ========= */

    const store = useStoreEmployee();
    const storeDropdowns = useStoreDropdowns();
    const storeEmployeeFlowRole = useStoreEmployeeFlowRole();
    const dropdownCompanyList = ref([]);
    const dropdownEmployeeFlowRole = ref([]);
    const dropdownFlowRole = ref([]);
    const dropdownPermission = ref([]);
    const route = useRoute();
    const router = useRouter();
    const companyIdModel = ref(null);
    const departmentAModel = ref(null);
    const departmentBModel = ref(null);
    const departmentCModel = ref(null);
    const departmentList = ref([[], [], []]);
    const dropdownClocktimeList = ref([]);
    const dropdownShiftTypeList = ref([]);
    const dropdownComputeLeaveTypeList = ref([]);
    const remindLightBoxSwitch = ref(false);
    const toSalarySetting = ref(false);
    const routerLink = ref({
      switch: false,
      permission: false,
      departmentPermission: false,
    });
    const successLightBoxSwitch = ref(false);
    const leave = ref({
      permission: computed(() =>
        routeInfo.value.find((item) => item.menuName === "EmployeeList")
      ),
      employeeCode: 0,
    });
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

    onMounted(() => {
      initialSet();
    });

    const initialSet = async (skip) => {
      document.querySelector("body").classList.add("loading");
      if (!skip) {
        store.$reset();
        storeDropdowns.$reset();
        storeEmployeeFlowRole.$reset();
      }

      // await Promise.all([
      //   store.actionGetEmployeeAsync(),
      //   storeDropdowns.actionGetDropdownCompanyAsync(),
      //   callStoreDropdownDepartment(),
      //   callStoreDropdownFlowRole(),
      //   callStoreDropdownPermission(),
      // ]);
      // await callStoreEmployeeFlowRole(
      //   store.resultEmployee.info.employeeId,
      //   true
      // );

      await store.actionGetEmployeeAsync();
      await storeDropdowns.actionGetDropdownCompanyAsync();
      await callStoreDropdownDepartment();
      await callStoreDropdownFlowRole();

      await callStoreEmployeeFlowRole(
        store.resultEmployee.info.employeeId,
        true
      );
      await callStoreDropdownPermission();
      document.querySelector("body").classList.remove("loading");
    };

    const callStoreDropdownDepartment = async () => {
      storeDropdowns.dropdownDepartmentParam.companyId = companyIdModel.value;
      await storeDropdowns.actionGetDropdownDepartmentAsync();
      dropdownCompanyList.value = storeDropdowns.resultDropdownCompany.infos;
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
    };

    // watch(departmentAModel, () => {
    //   if (departmentAModel.value === "") {
    //     return;
    //   }
    //   if (departmentAModel.value != "none") {
    //     store.postData.departmentId = departmentAModel.value;
    //     departmentBModel.value = "none";
    //     departmentCModel.value = "none";
    //   }
    // });

    // watch(departmentBModel, () => {
    //   if (departmentBModel.value === "") {
    //     return;
    //   }
    //   if (departmentBModel.value != "none") {
    //     store.postData.departmentId = departmentBModel.value;
    //     departmentAModel.value = "none";
    //     departmentCModel.value = "none";
    //   }
    // });

    // watch(departmentCModel, () => {
    //   if (departmentCModel.value === "") {
    //     return;
    //   }
    //   if (departmentCModel.value != "none") {
    //     store.postData.departmentId = departmentCModel.value;
    //     departmentAModel.value = "none";
    //     departmentBModel.value = "none";
    //   }
    // });

    const callStoreDropdownPermission = async () => {
      document.querySelector("body").classList.add("loading");
      await storeDropdowns.actionGetDropdownPermissionAsync();
      dropdownPermission.value = storeDropdowns.resultDropdownPermission.infos;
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
      store.postData.employeeFlowRoles = multipleValue.value;
      document.querySelector("body").classList.remove("loading");
    };

    let firstChange;

    const companyNameChange = async () => {
      document.querySelector("body").classList.add("loading");
      departmentNameSelect.value = [null];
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
      dropdownClocktimeList.value =
        storeDropdowns.resultDropdownClocktime.infos;
      if (storeDropdowns.resultDropdownClocktime.infos.length === 0) {
        remindLightBoxSwitch.value = true;
        store.resultErrorMessage = "查無上班時段，請先新增";
        routerLink.value.switch = true;
        routerLink.value.permission = routeInfo.value.find(
          (item) => item.menuName === "CheckInList"
        )?.isCreate;
        return;
      }
      await storeDropdowns.actionGetDropdownShiftTypeAsync();
      dropdownShiftTypeList.value =
        storeDropdowns.resultDropdownShiftType.infos;
      await storeDropdowns.actionGetDropdownComputeLeaveTypeAsync();
      dropdownComputeLeaveTypeList.value =
        storeDropdowns.resultComputeLeaveType.infos;
      store.postData.clocktimeId = null;
      store.postData.clocktimeId = null;

      store.postData.departmentId = null;
      firstChange = Boolean(storeDropdowns.dropdownDepartmentParam.companyId);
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
      //   store.postData.permissionId = null;
      // } else {
      //   await callStoreEmployeeFlowRole(
      //     store.resultEmployee.info.employeeId,
      //     true
      //   );
      //   store.postData.clocktimeId = null
      //   store.postData.shiftType = null
      //   store.postData.computeLeaveType = null
      // }
      // schema.value.fields.departmentId.tests[0].OPTIONS.test()
    };

    const saveEmployeeEdit = async () => {
      /* ======== 0418檔案上傳驗證 ========= */
      const storeFilaA = ref(store.postData.offerLetterFile.baseString);
      const storeFilaB = ref(store.postData.identityFrontFile.baseString);
      const storeFilaC = ref(store.postData.identityBackFile.baseString);
      if (
        storeFilaA.value == false ||
        storeFilaA.value == null ||
        storeFilaA.value == ""
      ) {
        fileDisA.value = true;
      }
      if (
        storeFilaB.value == false ||
        storeFilaB.value == null ||
        storeFilaB.value == ""
      ) {
        fileDisB.value = true;
      }
      if (
        storeFilaC.value == false ||
        storeFilaC.value == null ||
        storeFilaC.value == ""
      ) {
        fileDisC.value = true;
      }
      if (
        storeFilaA.value == false ||
        storeFilaA.value == null ||
        storeFilaA.value == "" ||
        storeFilaB.value == false ||
        storeFilaB.value == null ||
        storeFilaB.value == "" ||
        storeFilaC.value == false ||
        storeFilaC.value == null ||
        storeFilaC.value == ""
      ) {
        return;
      }

      document.querySelector("body").classList.add("loading");
      if (
        store.postData.employeeBirthday &&
        store.postData.employeeBirthday.toString().length > 10
      ) {
        store.postData.employeeBirthday = format(
          store.postData.employeeBirthday
        );
      }
      if (
        store.postData.endDate &&
        store.postData.endDate.toString().length > 10
      ) {
        store.postData.endDate = format(store.postData.endDate);
      }
      if (
        store.postData.startDate &&
        store.postData.startDate.toString().length > 10
      ) {
        store.postData.startDate = format(store.postData.startDate);
      }
      if (stringIsFreeClock.value) {
        if (stringIsFreeClock.value === "true") {
          store.postData.isFreeClock = true;
        } else {
          store.postData.isFreeClock = false;
        }
      }
      isFreeClockSwitch.value = true;
      await store.actionPostEmployeeAsync();
      document.querySelector("body").classList.remove("loading");
      if (store.resultErrorMessage) {
        remindLightBoxSwitch.value = true;
      } else {
        leave.value.employeeCode = store.resultPostEmployee;
        successLightBoxSwitch.value = true;
      }
    };

    let fakeYap = ref(true);

    const schema = computed(() => {
      return Yup.object().shape({
        clocktime: Yup.mixed().required("此為必填欄位"),
        companyIdModel: Yup.mixed().required("此為必填欄位"),
        employeeName: Yup.string().required("此為必填欄位"),
        computeLeaveType: Yup.mixed().required("此為必填欄位"),
        jobTitle: Yup.string().required("此為必填欄位"),
        employeeCode: Yup.string().required("此為必填欄位"),
        shiftType: Yup.mixed().required("此為必填欄位"),
        employeePhone: Yup.string().required("此為必填欄位"),
        employeeCellphone: Yup.string().required("此為必填欄位"),
        employeeAccount: Yup.string().required("此為必填欄位"),
        employeePin: Yup.string().required("此為必填欄位"),
        gender: Yup.string().required("此為必填欄位"),
        employeeBirthday: Yup.mixed().required("此為必填欄位"),
        startDate: Yup.mixed().required("此為必填欄位"),
        departmentId: Yup.mixed().test("", "此為必填欄位", () => {
          if (!firstChange) return true;
          return !!store.postData.departmentId;
          // if(store.postData.departmentId){
          //   fakeYap.value = false
          //   return true
          // }else{
          //   fakeYap.value = true
          //   return false
          // }
          // return store.postData.departmentId? true:false
        }),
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
          if (parseInt(i) === 0) store.postData.departmentId = null;
          nullSwitch = true;
        } else {
          store.postData.departmentId = parseInt(departmentNameSelect.value[i]);
        }
      }
      // schema.value.fields.departmentId.tests[0].OPTIONS.test();
      fakeYap.value = !!store.postData.departmentId;
    };

    const firstChangeEvent = () => {
      firstChange = true;
      fakeYap.value = !!store.postData.departmentId;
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
      startDate,
      endDate,
      employeeBirthday,
      multiples,
      store,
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
      format,
      multipleEvent,
      removeMultiples,
      companyNameChange,
      saveEmployeeEdit,
      onInvalidSubmit,
      getDepartmentTreeData,
      departmentEvent,
      firstChangeEvent,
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
