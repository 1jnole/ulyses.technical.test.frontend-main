## ADDED Requirements

### Requirement: Auto-scaling form matches ScalingPolicy
`AutoScalingFormComponent` MUST use a strictly typed reactive `FormGroup` whose submitted value conforms to `ScalingPolicy`.

#### Scenario: Initial form is created
- **WHEN** the component initializes
- **THEN** the form contains `policyName`, `baseInstanceType`, `baseNodes`, and `rules`

#### Scenario: Form is submitted
- **WHEN** the user submits a valid form
- **THEN** the emitted or logged payload conforms to `ScalingPolicy` and does not include fields outside that interface

### Requirement: Base instance type uses allowed model values
The form MUST restrict `baseInstanceType` to the values allowed by `ScalingPolicy` and priced by `INSTANCE_PRICES`.

#### Scenario: User selects an instance type
- **WHEN** the user opens the instance type selector
- **THEN** the available options are `t3.medium`, `m5.large`, and `c6g.xlarge`

### Requirement: Rules are dynamic typed FormArray controls
The form MUST represent scaling rules with a typed `FormArray` of controls matching `ScalingRule`.

#### Scenario: User adds a rule
- **WHEN** the user clicks the add rule control
- **THEN** the form appends a rule with `metric`, `operator`, `threshold`, and `adjustment`

#### Scenario: User removes a rule
- **WHEN** the user removes an existing rule
- **THEN** the form removes that rule and keeps the remaining payload valid

#### Scenario: Form has no rules
- **WHEN** the rules array is empty
- **THEN** the form can still represent a valid `ScalingPolicy` because the README does not require a minimum rule count

### Requirement: Estimated cost updates in real time
The component MUST calculate and display estimated cost with Angular Signals based on current form state and `INSTANCE_PRICES`.

#### Scenario: Base instance type changes
- **WHEN** the selected `baseInstanceType` changes
- **THEN** the displayed estimated cost updates using the matching `INSTANCE_PRICES` value

#### Scenario: Base node count changes
- **WHEN** `baseNodes` changes
- **THEN** the displayed estimated cost updates without requiring form submission

#### Scenario: Cost fields are incomplete or invalid
- **WHEN** fields required for cost calculation are incomplete or invalid
- **THEN** the UI displays a safe numeric estimate rather than throwing an error

### Requirement: Strict typing is preserved
The implementation MUST NOT introduce `any` types while building the form model, rules, cost calculation, or submit payload.

#### Scenario: TypeScript build runs
- **WHEN** the project is built with strict settings
- **THEN** the auto-scaling form compiles without `any`-based escapes
