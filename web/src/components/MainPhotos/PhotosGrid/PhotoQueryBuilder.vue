<template>
  <div class="photo-query-builder">
    <div class="d-flex align-center mb-5">
      <v-select
        v-model="selectedRuleId"
        :items="mergedRules"
        item-title="label"
        item-value="id"
        class="photo-query-builder__rule-select mr-2"
        bg-color="white"
        variant="outlined"
        density="compact"
        hide-details
      />
      <v-btn
        color="#2196f3"
        @click="addRule"
      >
        {{ mergedLabels.addRule }}
      </v-btn>
    </div>

    <div
      v-for="row in ruleRows"
      :key="row.index"
      class="photo-query-builder__rule d-flex align-center"
    >
      <label class="mr-5">{{ row.rule.label }}</label>

      <v-select
        v-if="row.rule.operators.length > 1"
        :model-value="row.query.operator"
        :items="row.rule.operators"
        class="photo-query-builder__operator mr-2"
        bg-color="white"
        variant="outlined"
        density="compact"
        hide-details
        @update:model-value="updateChildQuery(row.index, { operator: $event })"
      />

      <v-text-field
        v-if="row.rule.inputType === 'text'"
        :model-value="row.query.value"
        :placeholder="mergedLabels.textInputPlaceholder"
        class="photo-query-builder__value"
        bg-color="white"
        variant="outlined"
        density="compact"
        hide-details
        @update:model-value="updateChildQuery(row.index, { value: $event })"
      />

      <v-autocomplete
        v-else-if="row.rule.inputType === 'autocomplete'"
        :model-value="row.query.value"
        :items="choicesByRule[row.rule.id] || []"
        item-title="label"
        item-value="value"
        class="photo-query-builder__value"
        bg-color="white"
        variant="outlined"
        density="compact"
        multiple
        hide-details
        clearable
        @update:model-value="updateChildQuery(row.index, { value: $event })"
      />

      <v-spacer />

      <button
        type="button"
        class="photo-query-builder__remove"
        @click="removeChild(row.index)"
        v-html="mergedLabels.removeRule"
      ></button>
    </div>
  </div>
</template>

<script>
const DEFAULT_LABELS = {
  addRule: "Add Rule",
  removeRule: "&times;",
  textInputPlaceholder: "value",
}

// Defaults merged under each rule by type; "text" matches the previous query builder library.
// "autocomplete" rules are multi-value pickers whose options come from rule.getChoices().
const RULE_TYPE_DEFAULTS = {
  text: {
    operators: [
      "equals",
      "does not equal",
      "contains",
      "does not contain",
      "is empty",
      "is not empty",
      "begins with",
      "ends with",
    ],
    inputType: "text",
  },
  autocomplete: {
    operators: [],
    inputType: "autocomplete",
  },
}

export default {
  name: "PhotoQueryBuilder",
  props: {
    rules: {
      type: Array,
      required: true,
    },
    labels: {
      type: Object,
      default: () => ({}),
    },
    // Saved-filter shape: { logicalOperator?, children: [{ type: "query-builder-rule", query }] }
    query: {
      type: Object,
      required: true,
    },
  },
  emits: ["update:query"],
  data: () => ({
    selectedRuleId: null,
    choicesByRule: {},
  }),
  computed: {
    mergedLabels() {
      return Object.assign({}, DEFAULT_LABELS, this.labels)
    },
    mergedRules() {
      return this.rules.map((rule) => Object.assign({}, RULE_TYPE_DEFAULTS[rule.type], rule))
    },
    children() {
      return this.query.children || []
    },
    ruleRows() {
      return this.children
        .map((child, index) => ({
          index,
          query: child.query,
          rule: this.ruleById(child.query.rule),
        }))
        .filter((row) => row.rule)
    },
    // String key so the watcher fires on in-place pushes as well as replacements.
    usedRuleIdsKey() {
      return this.ruleRows.map((row) => row.rule.id).join("\n")
    },
  },
  watch: {
    usedRuleIdsKey: {
      handler() {
        this.loadChoices()
      },
      immediate: true,
    },
  },
  methods: {
    ruleById(ruleId) {
      return this.mergedRules.find((rule) => rule.id === ruleId) || null
    },
    async loadChoices() {
      for (const row of this.ruleRows) {
        const rule = row.rule
        if (!rule.getChoices || rule.id in this.choicesByRule) continue

        // Mark as loading so later calls do not refetch the same options.
        this.choicesByRule = Object.assign({}, this.choicesByRule, { [rule.id]: [] })
        const choices = await rule.getChoices()
        this.choicesByRule = Object.assign({}, this.choicesByRule, { [rule.id]: choices })
      }
    },
    emitChildren(children) {
      this.$emit("update:query", Object.assign({}, this.query, { children }))
    },
    addRule() {
      const rule = this.ruleById(this.selectedRuleId) || this.mergedRules[0]
      if (!rule) return

      const child = {
        type: "query-builder-rule",
        query: {
          rule: rule.id,
          operator: rule.operators[0],
          operand: typeof rule.operands === "undefined" ? rule.label : rule.operands[0],
          value: null,
        },
      }
      this.emitChildren(this.children.concat([child]))
    },
    removeChild(index) {
      this.emitChildren(this.children.filter((_child, i) => i !== index))
    },
    updateChildQuery(index, changes) {
      this.emitChildren(
        this.children.map((child, i) =>
          i === index
            ? Object.assign({}, child, { query: Object.assign({}, child.query, changes) })
            : child
        )
      )
    },
  },
}
</script>

<style scoped>
.photo-query-builder {
  padding: 0 1.25rem 1.25rem;
}

.photo-query-builder__rule-select {
  max-width: 250px;
}

.photo-query-builder__operator {
  max-width: 150px;
}

.photo-query-builder__value {
  max-width: 400px;
}

.photo-query-builder__rule {
  margin-top: 15px;
  margin-bottom: 15px;
  background-color: #fff9ea;
  padding: 9px 18px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.photo-query-builder__remove {
  color: #969696;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1;
  padding: 0 13px;
}

.photo-query-builder__remove:hover {
  color: #6a6a6a;
}
</style>
