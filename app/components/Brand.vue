<template>
  <NuxtLink to="/" class="brand inline-flex items-center gap-2.5 text-[19px] sm:text-[22px]">
    <img
      :src="$config.app.baseURL + 'mark.svg'"
      width="36"
      height="36"
      class="size-8 sm:size-9"
      alt=""
    />
    <Wordmark class="brand-text" />
    <span
      class="brand-text relative px-1.5 text-[11px] font-bold leading-none tracking-normal text-brand before:absolute before:inset-x-0 before:top-1/2 before:h-5 before:-translate-y-1/2 before:rounded-md before:bg-brand/10"
    >
      Бета
    </span>
  </NuxtLink>
</template>

<style scoped>
.brand-text {
  text-box: trim-both cap alphabetic;
}
@supports not (text-box: trim-both cap alphabetic) {
  .brand-text + .brand-text {
    top: 0.5px;
  }
}
</style>
