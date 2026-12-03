export const REPO = "https://github.com/deckoparty/decko";
export const API = "https://api.github.com/repos/deckoparty/decko/releases/latest";
export const installers = {
	windows: (version) => `Decko_${version}_x64-setup.exe`,
	macos: (version) => `Decko_${version}_aarch64.dmg`,
};

export function releaseFromApi(data) {
	const tag = data.tag_name;
	const version = tag.slice(1);
	const assets = {};
	for (const [platform, filename] of Object.entries(installers)) {
		const asset = data.assets.find((a) => a.name === filename(version));
		if (asset) assets[platform] = { url: asset.browser_download_url, size: asset.size };
	}
	return { tag, assets };
}
