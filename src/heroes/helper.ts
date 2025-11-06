export function parseRoles(rolesText: string): string[] {
    const split = rolesText.split('Roles:')[1].trim();
    return rolesText.split('  ');
}

export function parseAdjectives(adjectivesText: string): string[] {
    const split = adjectivesText.split('Adjectives')[1].trim();
    const withoutLegs = split.split('Legs')[0].trim();
    const adjectives = withoutLegs.split(', ');
    return adjectives;
}