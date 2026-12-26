export type FrontmatterProcessor = (
    change: (frontmatter: Record<string, unknown>) => void,
) => Promise<void>;

export interface PreviousReadProperty {
    value: unknown;
    existed: boolean;
}

export async function markReadWithFrontmatter(
    processFrontmatter: FrontmatterProcessor,
    propertyKey: string,
): Promise<PreviousReadProperty> {
    let value: unknown;
    let existed = false;
    await processFrontmatter(frontmatter => {
        existed = Object.prototype.hasOwnProperty.call(frontmatter, propertyKey);
        value = frontmatter[propertyKey];
        if (value !== true) frontmatter[propertyKey] = true;
    });
    return { value, existed };
}

export function restoreReadProperty(
    frontmatter: Record<string, unknown>,
    propertyKey: string,
    previousValue: unknown,
    previouslyExisted: boolean,
): boolean {
    if (frontmatter[propertyKey] !== true) return false;
    if (previouslyExisted) frontmatter[propertyKey] = previousValue;
    else delete frontmatter[propertyKey];
    return true;
}
