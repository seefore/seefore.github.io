---
layout: ../../layouts/Text.astro
title: From a clone to the diagram
says: Install seefore from a clone, check the example model, and open it as a page. Then start a model of your own.
order: 1
---

# From a clone to the diagram

This guide takes you from nothing to the example model open in your browser, and then starts a model of your own. You need Git and Node.js 24 or later.

## 1. Get seefore

```sh
git clone https://github.com/seefore/seefore.git
cd seefore
npm install
npm run build
npm link
```

`npm run build` builds the page that the command serves. `npm link` puts the command `seefore` on your path; it runs from this clone, so keep the folder.

## 2. Check the example

The repository holds one whole model in `examples/city-rides`: a made-up ride app, where a rider asks for a ride, a driver takes it, and the fare is held on the card and then charged.

```sh
seefore check --workdir=examples/city-rides
```

The check ends with these lines:

```text
93 records read. No problem. 3 for information.
Open changes: 1, each laid over the model alone and held with it.
4 scenarios walked.
4 rules: 4 hold.
```

- **93 records read.** Each record is one YAML file: a person, an app, a store, a connection, a flow, a scenario, a rule.
- **3 for information.** Three scenarios start in the middle of a ride, from facts they assume. The check tells you so; nothing is wrong.
- **Open changes: 1.** The example holds one proposed change. The check holds it too, as the model it would make.
- **4 scenarios walked.** The check follows every journey of each scenario, result by result.
- **4 rules: 4 hold.** No journey breaks a rule of the team.

## 3. Open it as a page

```sh
seefore --server --workdir=examples/city-rides
```

```text
seefore: 93 records read from examples/city-rides
seefore: 3 problems; run "seefore check" to list them
seefore: http://127.0.0.1:4400
```

The three "problems" are the three notes for information from step 2. Open the address in a browser.

- **Architecture** shows the diagram. `Systems`, `Containers` and `Components` are three depths of the same model. Pick a box to see what it is and what it is connected to.
- **Features** lists what the software does. Open a scenario, such as "Cancel a ride", and follow it: each step is lit on the diagram, and you choose the result it takes.
- **Rules** lists what the team holds the model to, and whether each holds.
- **Changes** lists what is proposed, with what each change would write.

The page reads the files anew each time it loads, so reload it after you change a file. The server answers this machine only. Stop it with Ctrl+C.

## 4. Start a model of your own

In the repository of your own system:

```sh
seefore init --name="My system"
```

```text
Wrote architecture/seefore.yaml, the marker of the model "My system".
Wrote CLAUDE.md, with five lines under "## Architecture".
Next, in Claude Code: /seefore:model
```

The model lives in `architecture/`, beside the code it describes. From here there are two ways to fill it.

- **By hand.** `seefore guide apps` prints the keys of a folder with one example; `seefore guide` lists the folders. Write a file, then run `seefore check`: it says what is wrong and how to mend it.
- **With Claude Code.** The plugin's skill `/seefore:model` reads your code and writes the people, the systems, the apps, the stores and the connections. Add the plugin once:

```text
/plugin marketplace add seefore/seefore
/plugin install seefore@seefore
```

Either way, `seefore check` and `seefore --server` work the same. Inside `architecture/`, or in the folder above it, they need no `--workdir`.

## Next

[A broken journey, and the change that mends it](/guides/break-and-mend/) shows what the check is for.
