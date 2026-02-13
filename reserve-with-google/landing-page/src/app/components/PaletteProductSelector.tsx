import {
    Button,
    Collection,
    Header,
    ListBox,
    ListBoxItem,
    ListBoxSection,
    Popover,
    Select,
    SelectValue,
    Text,
} from 'react-aria-components';
import {useTranslations} from 'next-intl';
import IcDown from '@/assets/icons/ic-down.svg';
import React from 'react';
import {Locale, PaletteGoogleServiceFeed} from "@/lib/server/actions/type";

interface ProductSelectorProps {
    services: PaletteGoogleServiceFeed[]
    locale: Locale
    onSelectionChange?: (serviceId: React.Key | null) => void
}

export function PaletteProductSelector({services, onSelectionChange, locale}: ProductSelectorProps) {
    const t = useTranslations('product_selector');

    if (services.length === 0) {
        return null;
    }

    const servicesByCategoryId = services.reduce<Record<string, PaletteGoogleServiceFeed[]>>((acc, cur) => {
        if (!acc[cur.category.id]) {
            acc[cur.category.id] = [];
        }
        acc[cur.category.id].push(cur);
        return acc
    }, {});

    const servicesList = Object.entries(servicesByCategoryId).map(([, services]) => ({
        category: services[0].category.name[locale] ?? services[0].category.name['en'] ?? services[0].category.name['ko'] ?? '',
        services: services.map(service => ({
            id: Number(service.id),
            name: service.name[locale] ?? service.name['en'] ?? service.name['ko'] ?? '',
            description: service.description?.[locale] ?? service.description?.['en'] ?? service.description?.['ko'] ?? ''
        }))
    }));


    return (
        <div className="max-w-[800px] flex-grow w-full bg-white p-[30px] pb-10">
            <div className="flex lg:max-w-[740px] flex-col items-center gap-6">
                <div className="flex w-full justify-start">
                    <p className="text-xl font-bold">{t('title')}</p>
                </div>
                <div className="w-full">
                    <Select
                        name="selectedService"
                        className="w-full group"
                        aria-label="Selected service"
                        onSelectionChange={onSelectionChange}
                    >
                        <Button className="flex h-12 py-3 px-4 w-full border-1 border-[#CCCCCC] cursor-pointer">
                            <SelectValue<typeof servicesList[number]['services'][number]>
                                className="flex-1 text-left text-base data-[placeholder]:text-gray-500 font-medium"
                            >
                                {({selectedItem}) =>
                                    <p className="font-medium">{selectedItem?.name ?? t('not_selected')}</p>
                                }
                            </SelectValue>
                            <IcDown className="transition-transform duration-200 group-data-open:rotate-180"/>
                        </Button>
                        <Popover className="w-[var(--trigger-width)]">
                            <ListBox items={servicesList}
                                     className="border-[#CCCCCC] border-1 max-h-80 overflow-y-auto bg-white">
                                {(categories) =>
                                    <ListBoxSection id={categories.category ?? 'None'}>
                                        {categories.category &&
                                            <Header className="text-lg font-bold pl-4 pr-6 py-2">{categories.category}</Header>
                                        }
                                        <Collection items={categories.services}>
                                            {(item) =>
                                                <ListBoxItem id={item.id}
                                                             className="flex flex-col pl-6 py-2 pr-6 hover:bg-[#F7F7F7]"
                                                             textValue={item.name}
                                                >
                                                    <Text slot="label" className="text-base font-medium">
                                                        {item.name}
                                                    </Text>
                                                    <Text slot="description"
                                                          className="font-normal text-sm text-gray-500 whitespace-pre-line">
                                                        {item.description}
                                                    </Text>
                                                </ListBoxItem>
                                            }
                                        </Collection>
                                    </ListBoxSection>
                                }
                            </ListBox>
                        </Popover>
                    </Select>
                </div>
            </div>
        </div>
    );
}
