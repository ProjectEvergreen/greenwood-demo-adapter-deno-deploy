# greenwood-demo-adapter-deno-deploy

A demonstration repo for deploying a full-stack Greenwood app with Deno and Deno
deploy.

## Development

### Basic Commands

To start the dev server, run:

```sh
deno task dev
```

To generate a production build, run:

```sh
deno task build
```

To serve a production build, run:

```sh
deno task serve
```

### Additional Commands

This project uses Deno's built-in developer tools and test runner. The tests use
the standard assertion library from [JSR](https://jsr.io/@std/assert) and run
without any permissions.

```sh
# Format the project
deno task format

# Check formatting without changing files
deno task format:check

# Lint the project
deno task lint

# Run the test suite (or re-run it on changes with test:watch)
deno task test
```
