// oxlint JS plugin re-implementing the three rules from `eslint-plugin-expo`,
// so consuming projects need no eslint / eslint-config-expo / eslint-plugin-expo.
// `meta.name` ("expo") provides the `expo/` rule prefix.

const noEnvVarDestructuring = {
  meta: {
    type: "problem",
    messages: {
      unexpectedDestructuring:
        "Unexpected destructuring. Cannot destructure {{value}} from process.env",
    },
  },
  create(context) {
    return {
      VariableDeclarator(node) {
        const left = node.id;
        const init = node.init;
        const isProcessEnv =
          init?.type === "MemberExpression" &&
          init.object.type === "Identifier" &&
          init.object.name === "process" &&
          init.property.type === "Identifier" &&
          init.property.name === "env";
        if (left.type === "ObjectPattern" && isProcessEnv) {
          for (const property of left.properties) {
            context.report({
              node,
              messageId: "unexpectedDestructuring",
              data: {
                value:
                  property.type === "Property" && property.value.type === "Identifier"
                    ? property.value.name
                    : "variables",
              },
            });
          }
        }
      },
    };
  },
};

const noDynamicEnvVar = {
  meta: {
    type: "problem",
    messages: {
      unexpectedDynamicAccess:
        "Unexpected dynamic access. Cannot dynamically access {{value}} from process.env",
    },
  },
  create(context) {
    return {
      VariableDeclarator(node) {
        const init = node.init;
        const isProcessEnv =
          init?.type === "MemberExpression" &&
          init.object.type === "MemberExpression" &&
          init.object.object.type === "Identifier" &&
          init.object.object.name === "process" &&
          init.object.property.type === "Identifier" &&
          init.object.property.name === "env";
        if (isProcessEnv && init.computed) {
          const value =
            init.property.type === "Identifier"
              ? init.property.name
              : init.property.type === "Literal"
                ? init.property.value
                : "";
          context.report({
            node,
            messageId: "unexpectedDynamicAccess",
            data: { value },
          });
        }
      },
    };
  },
};

const useDomExports = {
  meta: {
    type: "problem",
    messages: {
      noOtherExports:
        'Files with the "use dom" directive may not contain named exports or other default exports.',
      asyncDefaultExport: "The default export must not be an async function.",
      invalidDefaultExport: "The default export must be a function.",
      missingDefaultExport:
        'Files with the "use dom" directive must export a React component as the default export.',
    },
  },
  create(context) {
    return {
      Program(node) {
        let isDomComponent = false;
        let hasDefaultExport = false;
        for (const block of node.body) {
          if (
            block.type === "ExpressionStatement" &&
            block.expression.type === "Literal" &&
            block.expression.value === "use dom"
          ) {
            isDomComponent = true;
          }
          if (!isDomComponent) continue;

          if (
            block.type === "ExportNamedDeclaration" &&
            (!block.declaration ||
              (block.declaration.type !== "TSInterfaceDeclaration" &&
                block.declaration.type !== "TSTypeAliasDeclaration" &&
                block.declaration.type !== "TSModuleDeclaration"))
          ) {
            const hasDefaultSpecifier = block.specifiers.some(
              (specifier) =>
                specifier.type === "ExportSpecifier" &&
                specifier.exported.type === "Identifier" &&
                specifier.exported.name === "default",
            );
            if (hasDefaultSpecifier) {
              if (hasDefaultExport) {
                context.report({ node: block, messageId: "noOtherExports" });
                continue;
              }
              hasDefaultExport = true;
              if (block.specifiers.length > 1) {
                context.report({ node: block, messageId: "noOtherExports" });
              }
            } else {
              context.report({ node: block, messageId: "noOtherExports" });
            }
          }

          if (block.type === "ExportDefaultDeclaration") {
            if (hasDefaultExport) {
              context.report({ node: block, messageId: "noOtherExports" });
              continue;
            }
            hasDefaultExport = true;
            if (block.declaration.type === "Identifier") continue;
            if (
              block.declaration.type !== "FunctionDeclaration" &&
              block.declaration.type !== "ArrowFunctionExpression" &&
              block.declaration.type !== "FunctionExpression"
            ) {
              context.report({ node: block, messageId: "invalidDefaultExport" });
              continue;
            }
            if (block.declaration.async) {
              context.report({ node: block, messageId: "asyncDefaultExport" });
            }
          }

          if (
            block.type === "ExportAllDeclaration" &&
            block.exported &&
            block.exported.name === "default"
          ) {
            if (hasDefaultExport) {
              context.report({ node: block, messageId: "noOtherExports" });
              continue;
            }
            hasDefaultExport = true;
          }
        }

        if (isDomComponent && !hasDefaultExport) {
          context.report({ node, messageId: "missingDefaultExport" });
        }
      },
    };
  },
};

export default {
  meta: { name: "expo" },
  rules: {
    "use-dom-exports": useDomExports,
    "no-env-var-destructuring": noEnvVarDestructuring,
    "no-dynamic-env-var": noDynamicEnvVar,
  },
};
